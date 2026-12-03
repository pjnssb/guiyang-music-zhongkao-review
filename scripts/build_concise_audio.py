import asyncio
import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
import edge_tts

MEDIA_DIR = r"D:\exam\专注\app\public\media"
WORK_DIR = r"C:\Users\Administrator\.gemini\antigravity\brain\d613099f-f83e-4243-a8f9-f2ab303d7679\scratch\audio_concise_v2"
OUT_MP3 = r"D:\exam\专注\音乐中考总资料_考前精简版.mp3"
OUT_INDEX = r"D:\exam\专注\音乐中考总资料_考前精简版_时间轴目录.txt"
VOICE = "zh-CN-XiaoxiaoNeural"

# Loudness targets (EBU R128): TTS narration noticeably louder (+6 LU) than uniform music clips.
TTS_LUFS = -12.0
MUSIC_LUFS = -18.0
FADE_OUT_SEC = 1.8

# Each entry: (slide_num, media_file, start_sec, keep_dur_sec_or_None, apply_fade_out, intro_text)
# Carefully curated so long intros are trimmed while vocals/opera/signature features complete cleanly.
CONCISE_ITEMS = [
    # === Slide 4: 01 戏曲及行当 (7 genres + 5 roles = 12) ===
    (4, "media1.mp3", 0.0, None, False, "第4页，零一，戏曲及行当。京剧，穆桂英挂帅。"),
    (4, "media3.mp3", 0.0, 37.0, True, "豫剧，刘大哥讲话理太偏。"),
    (4, "media5.mp3", 18.0, 42.0, True, "昆曲，姹紫嫣红。"),
    (4, "media16.mp3", 10.0, 36.0, True, "黄梅戏，天仙配。"),
    (4, "media7.mp3", 9.0, 47.9, False, "越剧，天上掉下个林妹妹。"),
    (4, "media9.mp3", 0.0, 35.0, True, "评剧，花为媒。"),
    (4, "media10.mp3", 0.0, None, False, "秦腔，三娘教子。"),
    (4, "media11.mp3", 0.0, None, False, "京剧行当，老生。"),
    (4, "media15.mp3", 28.0, 38.0, True, "京剧行当，小生。"),
    (4, "media14.mp3", 0.0, None, False, "京剧行当，花旦。"),
    (4, "media1.mp3", 0.0, None, False, "京剧行当，青衣。"),
    (4, "media13.mp3", 20.0, 38.0, True, "京剧行当，净。"),

    # === Slide 6: 02 音乐体裁（中国传统/民族，每类选1个）(7) ===
    (6, "media17.mp3", 0.0, None, False, "第6页，零二，音乐体裁。丝竹乐，江南丝竹，欢乐歌。"),
    (6, "media24.mp3", 0.0, 30.0, True, "河北吹歌，小放驴。"),
    (6, "media23.mp3", 18.0, 34.9, False, "绛州鼓乐，老鼠娶妻。"),
    (6, "media19.mp3", 0.0, None, False, "中国民族管弦乐，春江花月夜。"),
    (6, "media20.mp3", 0.0, None, False, "琴歌，阳关三叠。"),
    (6, "media21.mp3", 0.0, None, False, "琴曲，梅花三弄。"),
    (6, "media22.mp3", 77.145, 38.187, False, "古曲，竹枝词。"),

    # === Slide 7: 02 音乐体裁（中外体裁，每类选1个）(9) ===
    (7, "media26.mp3", 10.0, 30.0, True, "第7页，零二，音乐体裁。影视音乐，辛德勒的名单。"),
    (7, "media30.mp3", 0.0, None, False, "进行曲，钢铁洪流进行曲。"),
    (7, "media35.mp3", 5.0, 30.0, True, "圆舞曲，蓝色多瑙河。"),
    (7, "media34.mp3", 0.0, None, False, "波尔卡，雷鸣电闪波尔卡。"),
    (7, "media36.mp3", 0.0, 36.0, True, "协奏曲，梁山伯与祝英台，小提琴协奏曲。"),
    (7, "media50.mp3", 0.0, None, False, "交响诗与交响音画，沃尔塔瓦河。"),
    (7, "media40.mp3", 0.0, None, False, "交响乐，命运交响曲。"),
    (7, "media43.mp3", 0.0, None, False, "序曲，卡门序曲。"),
    (7, "media45.mp3", 0.0, None, False, "歌剧与舞剧，天边有颗闪亮的星。"),

    # === Slide 8: 02 民歌（汉族三大类各1个，少数民族各1个）(11) ===
    (8, "media52.mp3", 0.0, None, False, "第8页，零二，民歌。汉族民歌，山歌，山丹丹开花红艳艳。"),
    (8, "media55.mp3", 0.0, None, False, "汉族民歌，小调，无锡景。"),
    (8, "media59.mp3", 0.0, None, False, "汉族民歌，劳动号子，军民大生产。"),
    (8, "media68.mp3", 0.0, None, False, "少数民族民歌，蒙古族，短调，金杯。"),
    (8, "media60.mp3", 0.0, None, False, "少数民族民歌，蒙古族，长调，牧歌。"),
    (8, "media62.mp3", 0.0, None, False, "少数民族民歌，维吾尔族，青春舞曲。"),
    (8, "media63.mp3", 0.0, None, False, "少数民族民歌，藏族，弦子，献上最洁白的哈达。"),
    (8, "media64.mp3", 0.0, None, False, "少数民族民歌，藏族，囊玛，阿玛勒火。"),
    (8, "media65.mp3", 0.0, None, False, "少数民族民歌，藏族，堆谐，正月十五那一天。"),
    (8, "media69.mp3", 0.0, 32.0, True, "西南地区少数民族民歌，苗族飞歌，苗岭飞歌。"),
    (8, "media67.mp3", 24.0, 41.4, False, "西南地区，侗族大歌，布谷催春。"),

    # === Slides 9-14: 02 主题旋律 (6) ===
    (9, "media70.mp3", 0.0, 34.0, True, "第9页，零二，主题旋律。第九，自新大陆交响曲。"),
    (10, "media33.mp3", 0.0, None, False, "第10页，主题旋律，溜冰圆舞曲。"),
    (11, "media71.mp3", 0.0, None, False, "第11页，主题旋律，保卫黄河。"),
    (12, "media72.mp3", 0.0, 34.0, True, "第12页，主题旋律，红旗颂。"),
    (13, "media73.mp3", 0.0, None, False, "第13页，主题旋律，二泉映月。"),
    (14, "media74.mp3", 0.0, 34.0, True, "第14页，主题旋律，梁山伯与祝英台。"),

    # === Slides 15-16: 02 节奏（每种拍号选1条）(4) ===
    (15, "media75.mp3", 0.0, None, False, "第15页，零二，节奏。四三拍节奏示例。"),
    (15, "media79.mp3", 0.0, None, False, "四二拍节奏示例。"),
    (15, "media82.mp3", 0.0, None, False, "八六拍节奏示例。"),
    (16, "media83.mp3", 0.0, None, False, "第16页，四四拍节奏示例。"),

    # === Slide 18: 03 演唱形式（11种形式各选1个）(11) ===
    (18, "media86.mp3", 0.0, None, False, "第18页，零三，演唱形式。混声合唱，国际歌。"),
    (18, "media90.mp3", 0.0, None, False, "女声合唱，乘着歌声的翅膀。"),
    (18, "media87.mp3", 0.0, 34.0, True, "齐唱，阿里郎。"),
    (18, "media100.mp3", 0.0, None, False, "男声齐唱，强军战歌。"),
    (18, "media94.mp3", 0.0, None, False, "轮唱，保卫黄河。"),
    (18, "media96.mp3", 0.0, None, False, "对唱，刘海砍樵。"),
    (18, "media97.mp3", 0.0, None, False, "重唱，花之二重唱。"),
    (18, "media92.mp3", 24.0, 36.0, True, "领唱、合唱，领航。"),
    (18, "media99.mp3", 0.0, None, False, "领唱、齐唱，雪花。"),
    (18, "media91.mp3", 18.0, 38.0, True, "无伴奏合唱，牧歌。"),
    (18, "media93.mp3", 0.0, None, False, "独唱，在希望的田野上。"),

    # === Slide 19: 03 演奏形式（6种形式各选1个）(6) ===
    (19, "media101.mp3", 0.0, None, False, "第19页，演奏形式。独奏，婚礼进行曲，管风琴。"),
    (19, "media104.mp3", 0.0, None, False, "管弦乐合奏，军队进行曲。"),
    (19, "media107.mp3", 0.0, None, False, "民乐合奏，彩云追月。"),
    (19, "media110.mp3", 0.0, 30.0, True, "管乐合奏，钢铁洪流进行曲。"),
    (19, "media112.mp3", 0.0, None, False, "领奏、齐奏，万马奔腾。"),
    (19, "media113.mp3", 8.0, 30.0, True, "重奏，西塔尔加小提琴，深情。"),

    # === Slide 21: 04 民族&西洋乐器（30种乐器音色各1段）(30) ===
    (21, "media114.mp3", 0.0, None, False, "第21页，零四，民族与西洋乐器。民族吹管，竹笛。"),
    (21, "media116.mp3", 0.0, None, False, "民族吹管，箫。"),
    (21, "media117.mp3", 0.0, None, False, "民族吹管，唢呐。"),
    (21, "media115.mp3", 0.0, None, False, "民族吹管，芦笙。"),
    (21, "media118.mp3", 0.0, 30.0, True, "民族拉弦，二胡。"),
    (21, "media119.mp3", 0.0, None, False, "民族拉弦，高胡。"),
    (21, "media120.mp3", 0.0, None, False, "民族弹拨，琵琶。"),
    (21, "media121.mp3", 0.0, None, False, "民族弹拨，古筝。"),
    (21, "media122.mp3", 0.0, None, False, "民族弹拨，中阮。"),
    (21, "media123.mp3", 0.0, None, False, "民族弹拨，扬琴。"),
    (21, "media124.mp3", 0.0, None, False, "民族弹拨，柳琴。"),
    (21, "media143.mp3", 0.0, 30.0, True, "民族弹拨，古琴。"),
    (21, "media125.mp3", 0.0, None, False, "民族打击，鼓。"),
    (21, "media126.mp3", 0.0, None, False, "民族打击，锣。"),
    (21, "media127.mp3", 0.0, None, False, "民族打击，钹。"),
    (21, "media128.mp3", 0.0, None, False, "民族打击，木鱼。"),
    (21, "media129.mp3", 0.0, None, False, "西洋木管，长笛。"),
    (21, "media130.mp3", 0.0, None, False, "西洋木管，短笛。"),
    (21, "media131.mp3", 0.0, None, False, "西洋木管，单簧管。"),
    (21, "media132.mp3", 0.0, None, False, "西洋木管，双簧管。"),
    (21, "media133.mp3", 0.0, None, False, "西洋木管，英国管。"),
    (21, "media134.mp3", 0.0, None, False, "西洋铜管，小号。"),
    (21, "media135.mp3", 0.0, None, False, "西洋铜管，大号。"),
    (21, "media136.mp3", 0.0, None, False, "西洋铜管，圆号。"),
    (21, "media137.mp3", 0.0, None, False, "西洋铜管，长号。"),
    (21, "media138.mp3", 0.0, None, False, "西洋弦乐，小提琴。"),
    (21, "media139.mp3", 0.0, None, False, "西洋弦乐，大提琴。"),
    (21, "media140.mp3", 0.0, None, False, "西洋打击，小军鼓。"),
    (21, "media141.mp3", 0.0, None, False, "西洋打击，三角铁。"),
    (21, "media142.mp3", 0.0, None, False, "西洋打击，定音鼓。"),

    # === Slide 22-24: 04 重点乐器代表作 (9) ===
    (22, "media153.mp3", 0.0, 32.0, True, "第22页，重点乐器代表作。竹笛，姑苏行。"),
    (22, "media146.mp3", 0.0, 32.0, True, "唢呐，百鸟朝凤。"),
    (22, "media18.mp3", 0.0, None, False, "高胡，雨打芭蕉。"),
    (22, "media150.mp3", 13.0, 28.0, True, "板胡，秦腔牌子曲。"),
    (22, "media145.mp3", 0.0, None, False, "琵琶，十面埋伏。"),
    (22, "media144.mp3", 0.0, 32.0, True, "古筝，战台风。"),
    (23, "media154.mp3", 0.0, 23.71, False, "第23页，单簧管主题d。"),
    (23, "media152.mp3", 0.0, 29.72, False, "英国管主题a。"),
    (24, "media148.mp3", 242.808, 25.227, False, "第24页，嘎达梅林，圆号主题。"),

    # === Slide 25: 管弦乐器组（每组选1个）(4) ===
    (25, "media156.mp3", 109.898, 12.48, False, "第25页，弦乐组示例。"),
    (25, "media155.mp3", 30.638, 7.1, False, "木管组示例。"),
    (25, "media42.mp3", 0.0, 15.913, False, "铜管组示例，大海与辛巴达的船。"),
    (25, "media155.mp3", 0.0, 30.338, False, "管弦乐示例。"),

    # === Slide 27: 05 节拍（5种拍号各选1首）(5) ===
    (27, "media160.mp3", 0.0, 35.0, True, "第27页，零五，节拍。四二拍，歌唱祖国。"),
    (27, "media158.mp3", 0.0, 34.0, True, "四三拍，雪绒花。"),
    (27, "media166.mp3", 0.0, None, False, "四四拍，红河谷。"),
    (27, "media167.mp3", 0.0, None, False, "八三拍，桑塔露琪亚。"),
    (27, "media90.mp3", 0.0, 32.0, True, "八六拍，乘着歌声的翅膀。"),

    # === Slides 28-33: 05 音乐记号、装饰音、变音记号 (14) ===
    (28, "media168.mp3", 0.0, None, False, "第28页，音乐记号。渐强。"),
    (28, "media169.mp3", 0.0, None, False, "渐弱。"),
    (28, "media43.mp3", 0.0, None, False, "顿音记号，卡门序曲。"),
    (29, "media170.mp3", 0.0, None, False, "第29页，自由延长记号，我的金色阿勒泰。"),
    (29, "audio3.wav", 0.0, None, False, "重音记号，军队进行曲。"),
    (30, "media171.m4a", 0.0, None, False, "第30页，装饰音记号。波音，草原夜色美。"),
    (30, "media172.mp3", 169.918, None, False, "颤音，雷鸣电闪波尔卡尾声部分。"),
    (31, "media173.mp3", 0.0, None, False, "第31页，上滑音，歌唱美丽的家乡。"),
    (31, "audio4.wav", 0.0, None, False, "下滑音，金杯。"),
    (32, "media174.m4a", 0.0, None, False, "第32页，前倚音，草原夜色美尾声部分。"),
    (32, "media175.mp3", 0.0, None, False, "后倚音，辽阔的草原。"),
    (33, "media176.mp3", 0.0, None, False, "第33页，变音记号。升记号。"),
    (33, "media66.mp3", 0.0, 32.0, True, "降记号。"),
    (33, "media177.m4a", 0.0, None, False, "还原记号。"),

    # === Slides 35-40: 05 创作手法（6种手法各1个）(6) ===
    (35, "media50.mp3", 0.0, None, False, "第35页，创作手法。完全重复，沃尔塔瓦河。"),
    (36, "media86.mp3", 0.0, None, False, "第36页，同头换尾，国际歌。"),
    (37, "media178.mp3", 0.0, None, False, "第37页，换头合尾，乃哟乃。"),
    (38, "media179.mp3", 0.0, 19.293, False, "第38页，模进，游击队歌、命运交响曲。"),
    (39, "media180.mp3", 0.0, None, False, "第39页，同音重复，中国人民解放军军歌。"),
    (40, "media181.mp3", 30.0, 44.0, True, "第40页，鱼咬尾，沂蒙山小调。"),

    # === Slide 41: 05 乐句（5句、4句、2句各选1首）(3) ===
    (41, "media62.mp3", 0.0, 18.146, False, "第41页，乐句。青春舞曲，五个乐句。"),
    (41, "media182.mp3", 4.532, 30.332, False, "阳光照耀着塔斯库尔干，四个乐句。"),
    (41, "media185.mp3", 12.608, None, False, "红旗颂，两个乐句。"),

    # === Slide 43: 06 作曲家及代表作（10位作曲家各选1首）(10) ===
    (43, "media186.mp3", 24.0, 33.5, False, "第43页，零六，作曲家及代表作。约翰施特劳斯，蓝色多瑙河。"),
    (43, "media105.mp3", 0.0, None, False, "肖斯塔科维奇，第二圆舞曲。"),
    (43, "media189.mp3", 4.0, 34.0, True, "门德尔松，乘着歌声的翅膀。"),
    (43, "media188.mp3", 20.0, 28.3, False, "柴可夫斯基，一八一二序曲。"),
    (43, "media191.mp3", 0.0, None, False, "比才，卡门序曲。"),
    (43, "media26.mp3", 10.0, 30.0, True, "约翰威廉姆斯，辛德勒的名单。"),
    (43, "media192.mp3", 0.0, None, False, "德沃夏克，念故乡，第九自新大陆交响曲。"),
    (43, "media190.mp3", 0.0, None, False, "斯美塔那，沃尔塔瓦河。"),
    (43, "media193.mp3", 0.0, None, False, "穆索尔斯基，图画展览会。"),
    (43, "media194.mp3", 0.0, None, False, "刘天华、阿炳，二泉映月。"),
]


def probe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", path]
    ).decode("utf-8", "ignore")
    return float(json.loads(out)["format"]["duration"])


async def synth_one(text: str, out_path: str, sem: asyncio.Semaphore):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        return
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, VOICE)
                await comm.save(out_path)
                return
            except Exception:
                if attempt == 3:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))


async def generate_all_tts(tts_dir: str):
    sem = asyncio.Semaphore(6)
    tasks = []
    for i, (_, _, _, _, _, text) in enumerate(CONCISE_ITEMS):
        out_path = os.path.join(tts_dir, f"tts_{i:03d}.mp3")
        tasks.append(synth_one(text, out_path, sem))
    await asyncio.gather(*tasks)


def loudnorm_two_pass(
    src: str,
    dst: str,
    target_i: float,
    lra: float,
    start: float = 0.0,
    keep_dur: float | None = None,
    apply_fade: bool = False,
):
    if os.path.exists(dst) and os.path.getsize(dst) > 500:
        return

    raw_total = probe_duration(src)
    avail = max(0.5, raw_total - start)
    eff_dur = min(avail, keep_dur) if (keep_dur is not None and keep_dur > 0) else avail

    trim_args = []
    if start > 0:
        trim_args += ["-ss", f"{start:.3f}"]
    trim_args += ["-i", src, "-t", f"{eff_dur:.3f}", "-vn"]

    # Pass 1: measure EBU R128 loudness stats
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-v", "info",
            *trim_args,
            "-af", f"loudnorm=I={target_i}:TP=-1.5:LRA={lra}:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="ignore",
        check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    filters = []
    if m:
        stats = json.loads(m.group(0))
        # Guard against pure-silence edge cases (-inf)
        if stats.get("input_i") not in ("-inf", None) and float(stats["input_i"]) > -60.0:
            filters.append(
                f"loudnorm=I={target_i}:TP=-1.5:LRA={lra}"
                f":measured_I={stats['input_i']}"
                f":measured_TP={stats['input_tp']}"
                f":measured_LRA={stats['input_lra']}"
                f":measured_thresh={stats['input_thresh']}"
                f":offset={stats['target_offset']}"
                f":linear=true"
            )
        else:
            filters.append(f"loudnorm=I={target_i}:TP=-1.5:LRA={lra}")
    else:
        filters.append(f"loudnorm=I={target_i}:TP=-1.5:LRA={lra}")

    if apply_fade and eff_dur > FADE_OUT_SEC + 1.0:
        fade_st = eff_dur - FADE_OUT_SEC
        filters.append(f"afade=t=out:st={fade_st:.2f}:d={FADE_OUT_SEC:.2f}")

    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *trim_args,
            "-af", ",".join(filters),
            "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k",
            dst,
        ],
        check=True,
    )


def make_silence(dst: str, dur: float):
    if os.path.exists(dst) and os.path.getsize(dst) > 500:
        return
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
            "-t", f"{dur:.2f}",
            "-c:a", "libmp3lame", "-b:a", "128k",
            dst,
        ],
        check=True,
    )


def fmt_ts(sec: float) -> str:
    s = int(sec)
    h, rem = divmod(s, 3600)
    m, sec_i = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{sec_i:02d}"


def main():
    tts_dir = os.path.join(WORK_DIR, "tts")
    norm_tts_dir = os.path.join(WORK_DIR, "norm_tts")
    norm_music_dir = os.path.join(WORK_DIR, "norm_music")
    os.makedirs(tts_dir, exist_ok=True)
    os.makedirs(norm_tts_dir, exist_ok=True)
    os.makedirs(norm_music_dir, exist_ok=True)

    n = len(CONCISE_ITEMS)
    print(f"Step 1/4: Generating {n} TTS introductions...")
    asyncio.run(generate_all_tts(tts_dir))

    sil_short = os.path.join(WORK_DIR, "sil_035.mp3")
    sil_gap = os.path.join(WORK_DIR, "sil_070.mp3")
    make_silence(sil_short, 0.35)
    make_silence(sil_gap, 0.70)

    print(f"Step 2/4: Two-pass loudnorm (TTS={TTS_LUFS} LUFS, Music={MUSIC_LUFS} LUFS) & smart vocal cuts...")
    jobs = []
    for i, (slide, mfile, st, dur, fade, text) in enumerate(CONCISE_ITEMS):
        raw_tts = os.path.join(tts_dir, f"tts_{i:03d}.mp3")
        dst_tts = os.path.join(norm_tts_dir, f"ntts_{i:03d}.mp3")
        jobs.append((raw_tts, dst_tts, TTS_LUFS, 7.0, 0.0, None, False))

        raw_music = os.path.join(MEDIA_DIR, mfile)
        dst_music = os.path.join(norm_music_dir, f"nmus_{i:03d}.mp3")
        jobs.append((raw_music, dst_music, MUSIC_LUFS, 11.0, st, dur, fade))

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(lambda args: loudnorm_two_pass(*args), jobs))

    print("Step 3/4: Building concat list & concise timeline index...")
    concat_file = os.path.join(WORK_DIR, "concat.txt")
    t_cursor = 0.0
    lines_index = [
        f"音乐中考总资料 · 考前精简版（响度均衡+人声完整版）时间轴目录（共 {n} 段）",
        f"说明：语音播报统一至 {TTS_LUFS} LUFS（人声突出），音乐片段统一至 {MUSIC_LUFS} LUFS（响度均衡）",
        "=" * 74,
        "",
    ]

    with open(concat_file, "w", encoding="utf-8") as cf:
        for i, (slide, mfile, st, dur, fade, text) in enumerate(CONCISE_ITEMS):
            dst_tts = os.path.join(norm_tts_dir, f"ntts_{i:03d}.mp3")
            dst_music = os.path.join(norm_music_dir, f"nmus_{i:03d}.mp3")
            d_tts = probe_duration(dst_tts)
            d_mus = probe_duration(dst_music)

            lines_index.append(f"[{fmt_ts(t_cursor)}] ({i+1:03d}/{n}) Slide {slide:02d} | {text} (音频 {d_mus:.1f}s)")
            for p in (dst_tts, sil_short, dst_music, sil_gap):
                safe_p = p.replace("\\", "/").replace("'", "'\\''")
                cf.write(f"file '{safe_p}'\n")
            t_cursor += d_tts + 0.35 + d_mus + 0.70

    with open(OUT_INDEX, "w", encoding="utf-8") as idx_f:
        idx_f.write("\n".join(lines_index) + "\n")
        idx_f.write(f"\n考前精简版总时长：{fmt_ts(t_cursor)} ({t_cursor/60:.1f} 分钟)\n")

    print(f"Step 4/4: Encoding clean single-stream MP3 to {OUT_MP3}...")
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", concat_file,
            "-vn", "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k",
            OUT_MP3,
        ],
        check=True,
    )
    final_dur = probe_duration(OUT_MP3)
    size_mb = os.path.getsize(OUT_MP3) / (1024 * 1024)
    print(f"DONE! Output: {OUT_MP3} | size={size_mb:.1f} MB | duration={fmt_ts(final_dur)}")


if __name__ == "__main__":
    main()
