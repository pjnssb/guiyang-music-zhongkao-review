import asyncio
import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
import edge_tts

MEDIA_DIR = r"D:\exam\专注\app\public\media"
WORK_DIR = r"C:\Users\Administrator\.gemini\antigravity\brain\d613099f-f83e-4243-a8f9-f2ab303d7679\scratch\audio_build"
OUT_MP3 = r"D:\exam\专注\音乐中考总资料_全集带语音讲解.mp3"
OUT_INDEX = r"D:\exam\专注\音乐中考总资料_音频时间轴目录.txt"
VOICE = "zh-CN-XiaoxiaoNeural"

# Each entry: (slide_num, media_file, start_sec, keep_dur_sec_or_None, intro_text)
# Ordered strictly following the PowerPoint slide and reading order.
ITEMS = [
    # === Slide 4: 01 戏曲及行当 (17) ===
    (4, "media1.mp3", 0.0, None, "第4页，零一，戏曲及行当。京剧，穆桂英挂帅。"),
    (4, "media2.mp3", 0.0, None, "京剧，这一封书信来得巧。"),
    (4, "media3.mp3", 0.0, None, "豫剧，刘大哥讲话理太偏。"),
    (4, "media5.mp3", 0.0, None, "昆曲，姹紫嫣红。"),
    (4, "media4.mp3", 0.0, None, "昆曲，玉簪记。"),
    (4, "media6.mp3", 0.0, None, "黄梅戏，对花。"),
    (4, "media16.mp3", 0.0, None, "黄梅戏，天仙配。"),
    (4, "media7.mp3", 0.0, None, "越剧，天上掉下个林妹妹。"),
    (4, "media8.mp3", 0.0, None, "越剧，十八相送。"),
    (4, "media9.mp3", 0.0, None, "评剧，花为媒。"),
    (4, "media10.mp3", 0.0, None, "秦腔，三娘教子。"),
    (4, "media11.mp3", 0.0, None, "京剧行当，老生。"),
    (4, "media15.mp3", 0.0, None, "京剧行当，小生。"),
    (4, "media14.mp3", 0.0, None, "京剧行当，花旦。"),
    (4, "media12.mp3", 0.0, None, "戏曲行当补充，花旦示例二，谁料皇榜中状元。"),
    (4, "media1.mp3", 0.0, None, "京剧行当，青衣。"),
    (4, "media13.mp3", 0.0, None, "京剧行当，净。"),

    # === Slide 6: 02 音乐体裁 (中国传统/民族) (9) ===
    (6, "media17.mp3", 0.0, None, "第6页，零二，音乐体裁。丝竹乐，江南丝竹，欢乐歌。"),
    (6, "media18.mp3", 0.0, None, "丝竹乐，广东音乐，雨打芭蕉。"),
    (6, "media24.mp3", 0.0, None, "河北吹歌，小放驴。"),
    (6, "media23.mp3", 0.0, None, "绛州鼓乐，老鼠娶妻。"),
    (6, "media19.mp3", 0.0, None, "中国民族管弦乐，春江花月夜。"),
    (6, "media20.mp3", 0.0, None, "琴歌，阳关三叠。"),
    (6, "media21.mp3", 0.0, None, "琴曲，梅花三弄。"),
    (6, "media22.mp3", 77.145, 38.187, "古曲，竹枝词。"),
    (6, "media25.mp3", 0.0, None, "古曲，杏花天影。"),

    # === Slide 7: 02 音乐体裁 (中外体裁) (27) ===
    (7, "media26.mp3", 0.0, None, "第7页，零二，音乐体裁。影视音乐，辛德勒的名单。"),
    (7, "media27.mp3", 0.0, None, "影视音乐，人世间。"),
    (7, "media28.mp3", 7.402, 33.255, "影视音乐，枉凝眉。"),
    (7, "media29.mp3", 0.0, None, "影视音乐，绒花。"),
    (7, "media30.mp3", 0.0, None, "进行曲，钢铁洪流进行曲。"),
    (7, "media31.mp3", 0.0, None, "进行曲，中国进行曲。"),
    (7, "media32.mp3", 0.0, None, "进行曲，人民志愿军战歌。"),
    (7, "media48.mp3", 0.0, None, "进行曲，军队的进行曲。"),
    (7, "media49.mp3", 0.0, None, "进行曲，婚礼进行曲。"),
    (7, "media33.mp3", 0.0, None, "圆舞曲，溜冰圆舞曲。"),
    (7, "media35.mp3", 0.0, None, "圆舞曲，蓝色多瑙河。"),
    (7, "audio2.wav", 0.0, None, "圆舞曲，第二圆舞曲。"),
    (7, "media34.mp3", 0.0, None, "波尔卡，雷鸣电闪波尔卡。"),
    (7, "media36.mp3", 0.0, None, "协奏曲，梁山伯与祝英台，小提琴协奏曲。"),
    (7, "media37.mp3", 0.0, None, "协奏曲，唤凤，唢呐协奏曲。"),
    (7, "audio1.wav", 0.0, None, "协奏曲，三门峡随想曲，二胡协奏曲。"),
    (7, "media50.mp3", 0.0, None, "交响诗与交响音画，沃尔塔瓦河。"),
    (7, "media38.mp3", 0.0, None, "交响音画，图画展览会，漫步主题。"),
    (7, "media39.mp3", 0.0, None, "交响音画，图画展览会，两个犹太人。"),
    (7, "media40.mp3", 0.0, None, "交响乐，命运交响曲。"),
    (7, "media41.mp3", 0.0, None, "交响乐，第九自新大陆交响曲。"),
    (7, "media42.mp3", 0.0, 15.913, "交响乐，大海与辛巴达的船。"),
    (7, "media43.mp3", 0.0, None, "序曲，卡门序曲。"),
    (7, "media44.mp3", 0.0, None, "序曲，一八一二序曲。"),
    (7, "media45.mp3", 0.0, None, "歌剧与舞剧，天边有颗闪亮的星。"),
    (7, "media46.mp3", 0.0, None, "歌剧与舞剧，西班牙舞曲。"),
    (7, "media47.mp3", 0.0, None, "歌剧与舞剧，飞天仙子。"),

    # === Slide 8: 02 民歌 (19) ===
    (8, "media51.mp3", 0.0, None, "第8页，零二，民歌。汉族民歌，山歌，打支山歌过横排。"),
    (8, "media52.mp3", 0.0, None, "汉族民歌，山歌，山丹丹开花红艳艳。"),
    (8, "media53.mp3", 0.0, None, "汉族民歌，山歌，上去高山望平川。"),
    (8, "media54.mp3", 0.0, None, "汉族民歌，小调，沂蒙山小调。"),
    (8, "media55.mp3", 0.0, None, "汉族民歌，小调，无锡景。"),
    (8, "media56.mp3", 0.0, None, "汉族民歌，小调，桃花红杏花白。"),
    (8, "media58.mp3", 0.0, None, "汉族民歌，劳动号子，哈腰挂。"),
    (8, "media57.mp3", 0.0, None, "汉族民歌，劳动号子，崔咚崔。"),
    (8, "media59.mp3", 0.0, None, "汉族民歌，劳动号子，军民大生产。"),
    (8, "media68.mp3", 0.0, None, "少数民族民歌，蒙古族，短调，金杯。"),
    (8, "media60.mp3", 0.0, None, "少数民族民歌，蒙古族，长调，牧歌。"),
    (8, "media61.mp3", 0.0, None, "少数民族民歌，维吾尔族，赛乃姆。"),
    (8, "media62.mp3", 0.0, None, "少数民族民歌，维吾尔族，青春舞曲。"),
    (8, "media63.mp3", 0.0, None, "少数民族民歌，藏族，弦子，献上最洁白的哈达。"),
    (8, "media64.mp3", 0.0, None, "少数民族民歌，藏族，囊玛，阿玛勒火。"),
    (8, "media65.mp3", 0.0, None, "少数民族民歌，藏族，堆谐，正月十五那一天。"),
    (8, "media66.mp3", 0.0, None, "西南地区少数民族民歌，苗族飞歌，歌唱美丽的家乡，第一段。"),
    (8, "media69.mp3", 0.0, None, "西南地区，苗族飞歌，歌唱美丽的家乡，第二段，苗岭飞歌。"),
    (8, "media67.mp3", 0.0, None, "西南地区，侗族大歌，布谷催春。"),

    # === Slides 9-14: 02 主题旋律 (9) ===
    (9, "media19.mp3", 0.0, None, "第9页，零二，主题旋律。春江花月夜。"),
    (9, "media70.mp3", 0.0, None, "主题旋律，第九，自新大陆交响曲。"),
    (10, "media26.mp3", 0.0, None, "第10页，主题旋律，辛德勒的名单。"),
    (10, "media33.mp3", 0.0, None, "主题旋律，溜冰圆舞曲。"),
    (11, "media71.mp3", 0.0, None, "第11页，主题旋律，保卫黄河。"),
    (12, "media72.mp3", 0.0, None, "第12页，主题旋律，红旗颂。"),
    (13, "media73.mp3", 0.0, None, "第13页，主题旋律，二泉映月。"),
    (14, "media21.mp3", 0.0, None, "第14页，主题旋律，梅花三弄。"),
    (14, "media74.mp3", 0.0, None, "主题旋律，梁山伯与祝英台。"),

    # === Slides 15-16: 02-1 / 02-2 节奏 (11) ===
    (15, "media75.mp3", 0.0, None, "第15页，零二之一，节奏。第一条，四三拍节奏。"),
    (15, "media76.mp3", 0.0, None, "第二条，四三拍节奏。"),
    (15, "media77.mp3", 0.0, None, "第三条，四三拍节奏。"),
    (15, "media78.mp3", 0.0, None, "第四条，四三拍节奏。"),
    (15, "media79.mp3", 0.0, None, "第五条，四二拍节奏。"),
    (15, "media81.mp3", 0.0, None, "第六条，四二拍节奏。"),
    (15, "media80.mp3", 0.0, None, "第七条，四三拍节奏。"),
    (15, "media82.mp3", 0.0, None, "第八条，八六拍节奏。"),
    (16, "media83.mp3", 0.0, None, "第16页，零二之二，节奏。第一条，四四拍节奏。"),
    (16, "media84.mp3", 0.0, None, "第二条，四四拍节奏。"),
    (16, "media85.mp3", 0.0, None, "第三条，四四拍节奏。"),

    # === Slide 18: 03 演唱形式 (15) ===
    (18, "media86.mp3", 0.0, None, "第18页，零三，演唱形式。混声合唱，国际歌。"),
    (18, "media88.mp3", 0.0, None, "混声合唱，夏夜圆舞曲。"),
    (18, "media90.mp3", 0.0, None, "女声合唱，乘着歌声的翅膀。"),
    (18, "media87.mp3", 0.0, None, "齐唱，阿里郎。"),
    (18, "media89.mp3", 0.0, None, "齐唱，没有共产党就没有新中国。"),
    (18, "media100.mp3", 0.0, None, "男声齐唱，强军战歌。"),
    (18, "media94.mp3", 0.0, None, "轮唱，保卫黄河。"),
    (18, "media96.mp3", 0.0, None, "对唱，刘海砍樵。"),
    (18, "media95.mp3", 0.0, None, "对唱，对花。"),
    (18, "media97.mp3", 0.0, None, "重唱，花之二重唱。"),
    (18, "media98.mp3", 0.0, None, "重唱，桑塔露琪亚。"),
    (18, "media92.mp3", 0.0, None, "领唱、合唱，领航。"),
    (18, "media99.mp3", 0.0, None, "领唱、齐唱，雪花。"),
    (18, "media91.mp3", 0.0, None, "无伴奏合唱，牧歌。"),
    (18, "media93.mp3", 0.0, None, "独唱，在希望的田野上。"),

    # === Slide 19: 03 演奏形式 (14) ===
    (19, "media101.mp3", 0.0, None, "第19页，演奏形式。独奏，婚礼进行曲，管风琴。"),
    (19, "media102.mp3", 0.0, None, "独奏，阳光照耀着塔什库尔干，小提琴。"),
    (19, "media103.mp3", 0.0, None, "独奏，爱的罗曼斯，西班牙吉他。"),
    (19, "media104.mp3", 0.0, None, "管弦乐合奏，军队进行曲。"),
    (19, "media105.mp3", 0.0, None, "管弦乐合奏，第二圆舞曲。"),
    (19, "media72.mp3", 0.0, None, "管弦乐合奏，红旗颂。"),
    (19, "media106.mp3", 0.0, None, "民乐合奏，台湾风情画。"),
    (19, "media107.mp3", 0.0, None, "民乐合奏，彩云追月。"),
    (19, "media108.mp3", 0.0, None, "民乐合奏，春江花月夜。"),
    (19, "media109.mp3", 0.0, None, "管乐合奏，没有共产党就没有新中国。"),
    (19, "media110.mp3", 0.0, None, "管乐合奏，钢铁洪流进行曲。"),
    (19, "media111.mp3", 0.0, None, "管乐合奏，人民军队忠于党。"),
    (19, "media112.mp3", 0.0, None, "领奏、齐奏，万马奔腾。"),
    (19, "media113.mp3", 0.0, None, "重奏，西塔尔加小提琴，深情。"),

    # === Slide 21: 04 民族&西洋乐器 (30) ===
    (21, "media114.mp3", 0.0, None, "第21页，零四，民族与西洋乐器。民族乐器，吹管，竹笛。"),
    (21, "media116.mp3", 0.0, None, "民族乐器，吹管，箫。"),
    (21, "media117.mp3", 0.0, None, "民族乐器，吹管，唢呐。"),
    (21, "media115.mp3", 0.0, None, "民族乐器，吹管，芦笙。"),
    (21, "media118.mp3", 0.0, None, "民族乐器，拉弦，二胡。"),
    (21, "media119.mp3", 0.0, None, "民族乐器，拉弦，高胡。"),
    (21, "media120.mp3", 0.0, None, "民族乐器，弹拨，琵琶。"),
    (21, "media121.mp3", 0.0, None, "民族乐器，弹拨，古筝。"),
    (21, "media122.mp3", 0.0, None, "民族乐器，弹拨，中阮。"),
    (21, "media123.mp3", 0.0, None, "民族乐器，弹拨，扬琴。"),
    (21, "media124.mp3", 0.0, None, "民族乐器，弹拨，柳琴。"),
    (21, "media143.mp3", 0.0, None, "民族乐器，弹拨，古琴。"),
    (21, "media125.mp3", 0.0, None, "民族乐器，打击，鼓。"),
    (21, "media126.mp3", 0.0, None, "民族乐器，打击，锣。"),
    (21, "media127.mp3", 0.0, None, "民族乐器，打击，钹。"),
    (21, "media128.mp3", 0.0, None, "民族乐器，打击，木鱼。"),
    (21, "media129.mp3", 0.0, None, "西洋乐器，木管，长笛。"),
    (21, "media130.mp3", 0.0, None, "西洋乐器，木管，短笛。"),
    (21, "media131.mp3", 0.0, None, "西洋乐器，木管，单簧管。"),
    (21, "media132.mp3", 0.0, None, "西洋乐器，木管，双簧管。"),
    (21, "media133.mp3", 0.0, None, "西洋乐器，木管，英国管。"),
    (21, "media134.mp3", 0.0, None, "西洋乐器，铜管，小号。"),
    (21, "media135.mp3", 0.0, None, "西洋乐器，铜管，大号。"),
    (21, "media136.mp3", 0.0, None, "西洋乐器，铜管，圆号。"),
    (21, "media137.mp3", 0.0, None, "西洋乐器，铜管，长号。"),
    (21, "media138.mp3", 0.0, None, "西洋乐器，弦乐，小提琴。"),
    (21, "media139.mp3", 0.0, None, "西洋乐器，弦乐，大提琴。"),
    (21, "media140.mp3", 0.0, None, "西洋乐器，打击，小军鼓。"),
    (21, "media141.mp3", 0.0, None, "西洋乐器，打击，三角铁。"),
    (21, "media142.mp3", 0.0, None, "西洋乐器，打击，定音鼓。"),

    # === Slide 22: 04 民族&西洋乐器（重点） (16) ===
    (22, "media153.mp3", 0.0, None, "第22页，零四，民族与西洋乐器，重点。民族乐器，吹管，竹笛，姑苏行。"),
    (22, "media146.mp3", 0.0, 41.27, "民族乐器，吹管，唢呐，百鸟朝凤。"),
    (22, "media73.mp3", 0.0, None, "民族乐器，拉弦，二胡，二泉映月。"),
    (22, "media18.mp3", 0.0, None, "民族乐器，拉弦，高胡，雨打芭蕉。"),
    (22, "media150.mp3", 0.0, None, "民族乐器，拉弦，板胡，秦腔牌子曲。"),
    (22, "media145.mp3", 0.0, None, "民族乐器，弹拨，琵琶，十面埋伏。"),
    (22, "media144.mp3", 0.0, None, "民族乐器，弹拨，古筝，战台风。"),
    (22, "media21.mp3", 0.0, None, "民族乐器，弹拨，古琴，梅花三弄。"),
    (22, "media22.mp3", 77.145, 38.187, "编钟编磬，竹枝词。"),
    (22, "media151.mp3", 0.0, None, "西洋乐器，木管，长笛。"),
    (22, "media149.mp3", 2.108, None, "西洋乐器，木管，短笛。"),
    (22, "media147.mp3", 0.0, None, "西洋乐器，木管，双簧管。"),
    (22, "media152.mp3", 0.0, 29.72, "西洋乐器，木管，英国管。"),
    (22, "media148.mp3", 249.808, 18.227, "西洋乐器，铜管，圆号。"),
    (22, "media74.mp3", 0.0, None, "西洋乐器，弦乐，小提琴，梁祝。"),
    (22, "media26.mp3", 0.0, None, "西洋乐器，弦乐，小提琴，辛德勒的名单。"),

    # === Slide 23: 主题d（单簧管）& A段 主题a（英国管） (2) ===
    (23, "media154.mp3", 0.0, 23.71, "第23页，主题d，单簧管，四四拍，稍慢一点。"),
    (23, "media152.mp3", 0.0, 29.72, "A段，主题a，英国管，四四拍，广板。"),

    # === Slide 24: 《嘎达梅林》主题 (1) ===
    (24, "media148.mp3", 242.808, 25.227, "第24页，嘎达梅林主题，两条旋律中选择双簧管、圆号。"),

    # === Slide 25: 弦乐组 / 木管组 / 铜管组 / 管弦乐 (10) ===
    (25, "media50.mp3", 0.0, None, "第25页，弦乐组，示例一，沃尔塔瓦河。"),
    (25, "media33.mp3", 0.0, None, "弦乐组，示例二，溜冰圆舞曲。"),
    (25, "media156.mp3", 109.898, 12.48, "弦乐组，示例三。"),
    (25, "media155.mp3", 66.392, 46.966, "弦乐组，示例四。"),
    (25, "media148.mp3", 283.336, 32.479, "弦乐组，示例五。"),
    (25, "media155.mp3", 30.638, 7.1, "木管组示例。"),
    (25, "media30.mp3", 0.0, None, "铜管组，示例一，钢铁洪流进行曲。"),
    (25, "media42.mp3", 0.0, 15.913, "铜管组，示例二，大海与辛巴达的船。"),
    (25, "audio2.wav", 0.0, None, "管弦乐，示例一，第二圆舞曲。"),
    (25, "media155.mp3", 0.0, 30.338, "管弦乐，示例二。"),

    # === Slide 27: 05 节拍 (22) ===
    (27, "media157.mp3", 0.0, None, "第27页，零五，节拍。第一类，四二拍。天边有颗闪亮的星。"),
    (27, "media160.mp3", 0.0, None, "四二拍，歌唱祖国。"),
    (27, "media161.mp3", 0.0, None, "四二拍，中国人民志愿军战歌。"),
    (27, "media59.mp3", 0.0, None, "四二拍，中国人民解放军军歌与军民大生产。"),
    (27, "media71.mp3", 0.0, None, "四二拍，保卫黄河。"),
    (27, "media43.mp3", 0.0, None, "四二拍，卡门序曲。"),
    (27, "media89.mp3", 0.0, None, "四二拍，没有共产党就没有新中国。"),
    (27, "media158.mp3", 0.0, None, "第二类，四三拍。雪绒花。"),
    (27, "media87.mp3", 0.0, None, "四三拍，阿里郎。"),
    (27, "media159.mp3", 0.0, None, "四三拍，彩色的中国。"),
    (27, "media162.mp3", 0.0, None, "四三拍，我爱祖国的蓝天。"),
    (27, "media35.mp3", 0.0, None, "四三拍，蓝色多瑙河圆舞曲。"),
    (27, "media33.mp3", 0.0, None, "四三拍，溜冰圆舞曲。"),
    (27, "media86.mp3", 0.0, None, "第三类，四四拍。国际歌。"),
    (27, "media166.mp3", 0.0, None, "四四拍，红河谷。"),
    (27, "media164.mp3", 0.0, None, "四四拍，彩云追月。"),
    (27, "media70.mp3", 0.0, None, "四四拍，第九，自新大陆交响曲。"),
    (27, "media165.mp3", 0.0, None, "四四拍，青春舞曲。"),
    (27, "media163.mp3", 0.0, None, "四四拍，游击队歌。"),
    (27, "media167.mp3", 0.0, None, "第四类，八三拍。桑塔露琪亚。"),
    (27, "media90.mp3", 0.0, None, "第五类，八六拍。乘着歌声的翅膀。"),
    (27, "media50.mp3", 0.0, None, "八六拍，沃尔塔瓦河。"),

    # === Slide 28: 05 音乐记号 (3) ===
    (28, "media168.mp3", 0.0, None, "第28页，零五，音乐记号。渐强。"),
    (28, "media169.mp3", 0.0, None, "渐弱。"),
    (28, "media43.mp3", 0.0, None, "顿音记号，卡门序曲。"),

    # === Slide 29: 05 装饰音与音乐记号 (2) ===
    (29, "media170.mp3", 0.0, None, "第29页，零五，音乐记号。自由延长记号，我的金色阿勒泰。"),
    (29, "audio3.wav", 0.0, None, "重音记号，军队进行曲。"),

    # === Slide 30: 05 装饰音记号 波音 颤音 (2) ===
    (30, "media171.m4a", 0.0, None, "第30页，零五，装饰音记号。波音，草原夜色美。"),
    (30, "media172.mp3", 169.918, None, "颤音，雷鸣电闪波尔卡尾声部分。"),

    # === Slide 31: 05 装饰音记号 上滑音 下滑音 (2) ===
    (31, "media173.mp3", 0.0, None, "第31页，零五，装饰音记号。上滑音，歌唱美丽的家乡。"),
    (31, "audio4.wav", 0.0, None, "下滑音，金杯。"),

    # === Slide 32: 05 装饰音记号 前倚音 后倚音 (2) ===
    (32, "media174.m4a", 0.0, None, "第32页，零五，装饰音记号。前倚音，草原夜色美尾声部分。"),
    (32, "media175.mp3", 0.0, None, "后倚音，辽阔的草原。"),

    # === Slide 33: 05 变音记号 (3) ===
    (33, "media176.mp3", 0.0, None, "第33页，零五，变音记号。升记号。"),
    (33, "media66.mp3", 0.0, None, "降记号。"),
    (33, "media177.m4a", 0.0, None, "还原记号，自然记号。"),

    # === Slides 35-40: 05 创作手法 (6) ===
    (35, "media50.mp3", 0.0, None, "第35页，零五，创作手法。完全重复，把前面的乐句或乐节，音高、节奏全部原封不动照搬一遍，没有任何改动。代表作品，沃尔塔瓦河。"),
    (36, "media86.mp3", 0.0, None, "第36页，创作手法。同头换尾，旋律的开头部分相同，结尾部分不同，是旋律发展中最常见的手法之一。代表作品，国际歌。"),
    (37, "media178.mp3", 0.0, None, "第37页，创作手法。换头合尾，旋律的开头部分不同，结尾部分保持一致，在变化中寻求统一。代表作品，乃哟乃。"),
    (38, "media179.mp3", 0.0, 19.293, "第38页，创作手法。模进，将旋律片段在不同高度上重复，类似于复制粘贴，强化音乐形象。代表作品，游击队歌、命运交响曲。"),
    (39, "media180.mp3", 0.0, None, "第39页，创作手法。同音重复，同一个音高连续反复出现，旋律线不上下起伏，靠节奏变化推动音乐。代表作品，中国人民解放军军歌。"),
    (40, "media181.mp3", 0.0, None, "第40页，创作手法。鱼咬尾，前一乐句的结束音，恰好是后一乐句的开始音，使旋律环环相扣、连绵不断。代表作品，山东民歌，沂蒙山小调。"),

    # === Slide 41: 05 乐句 (7) ===
    (41, "media62.mp3", 0.0, 18.146, "第41页，零五，乐句。青春舞曲，五个乐句。"),
    (41, "media182.mp3", 4.532, 30.332, "阳光照耀着塔斯库尔干，四个乐句。"),
    (41, "media183.mp3", 0.0, 32.915, "图画展览会，四个乐句。"),
    (41, "media157.mp3", 0.0, 44.703, "天边有颗闪亮的星，四个乐句。"),
    (41, "media184.mp3", 0.0, 38.879, "映山红，四个乐句。"),
    (41, "media43.mp3", 0.0, None, "卡门，四个乐句。"),
    (41, "media185.mp3", 12.608, None, "红旗颂，两个乐句。"),

    # === Slide 43: 06 作曲家及代表作 (12) ===
    (43, "media186.mp3", 0.0, None, "第43页，零六，作曲家及代表作。约翰施特劳斯，蓝色多瑙河。"),
    (43, "media187.mp3", 0.0, None, "约翰施特劳斯，雷鸣电闪波尔卡。"),
    (43, "media105.mp3", 0.0, None, "肖斯塔科维奇，第二圆舞曲。"),
    (43, "media189.mp3", 0.0, None, "门德尔松，乘着歌声的翅膀。"),
    (43, "media188.mp3", 0.0, None, "柴可夫斯基，一八一二序曲。"),
    (43, "media46.mp3", 0.0, None, "柴可夫斯基，西班牙舞曲。"),
    (43, "media191.mp3", 0.0, None, "比才，卡门序曲。"),
    (43, "media26.mp3", 0.0, None, "约翰威廉姆斯，辛德勒的名单。"),
    (43, "media192.mp3", 0.0, None, "德沃夏克，念故乡，第九自新大陆交响曲。"),
    (43, "media190.mp3", 0.0, None, "斯美塔那，沃尔塔瓦河。"),
    (43, "media193.mp3", 0.0, None, "穆索尔斯基，图画展览会。"),
    (43, "media194.mp3", 0.0, None, "刘天华、阿炳，二泉映月。"),
]


async def synth_one(idx: int, text: str, out_path: str, sem: asyncio.Semaphore):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        return
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, VOICE)
                await comm.save(out_path)
                return
            except Exception as e:
                if attempt == 3:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))


async def generate_all_tts(tts_dir: str):
    sem = asyncio.Semaphore(6)
    tasks = []
    for i, (_, _, _, _, text) in enumerate(ITEMS):
        out_path = os.path.join(tts_dir, f"tts_{i:03d}.mp3")
        tasks.append(synth_one(i, text, out_path, sem))
    await asyncio.gather(*tasks)


def probe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", path]
    ).decode("utf-8", "ignore")
    return float(json.loads(out)["format"]["duration"])


def normalize_segment(src: str, dst: str, start: float = 0.0, dur: float | None = None):
    if os.path.exists(dst) and os.path.getsize(dst) > 500:
        return
    cmd = ["ffmpeg", "-y", "-v", "error"]
    if start > 0:
        cmd += ["-ss", f"{start:.3f}"]
    cmd += ["-i", src]
    if dur is not None and dur > 0:
        cmd += ["-t", f"{dur:.3f}"]
    cmd += ["-vn", "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k", dst]
    subprocess.run(cmd, check=True)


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
    assert len(ITEMS) == 241, f"Expected 241 items, got {len(ITEMS)}"
    tts_dir = os.path.join(WORK_DIR, "tts")
    norm_tts_dir = os.path.join(WORK_DIR, "norm_tts")
    norm_music_dir = os.path.join(WORK_DIR, "norm_music")
    os.makedirs(tts_dir, exist_ok=True)
    os.makedirs(norm_tts_dir, exist_ok=True)
    os.makedirs(norm_music_dir, exist_ok=True)

    print("Step 1/4: Generating 241 neural TTS introductions...")
    asyncio.run(generate_all_tts(tts_dir))
    print("TTS generation done.")

    sil_short = os.path.join(WORK_DIR, "sil_035.mp3")
    sil_gap = os.path.join(WORK_DIR, "sil_080.mp3")
    make_silence(sil_short, 0.35)
    make_silence(sil_gap, 0.80)

    print("Step 2/4: Normalizing TTS & trimmed music segments to 44.1kHz stereo 128k MP3...")
    jobs = []
    for i, (slide, mfile, st, dur, text) in enumerate(ITEMS):
        raw_tts = os.path.join(tts_dir, f"tts_{i:03d}.mp3")
        dst_tts = os.path.join(norm_tts_dir, f"ntts_{i:03d}.mp3")
        jobs.append((raw_tts, dst_tts, 0.0, None))

        raw_music = os.path.join(MEDIA_DIR, mfile)
        dst_music = os.path.join(norm_music_dir, f"nmus_{i:03d}.mp3")
        jobs.append((raw_music, dst_music, st, dur))

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(lambda args: normalize_segment(*args), jobs))
    print("Normalization done.")

    print("Step 3/4: Building concat list & timeline directory...")
    concat_file = os.path.join(WORK_DIR, "concat.txt")
    t_cursor = 0.0
    lines_index = [
        "音乐中考总资料 · 全集带语音讲解 时间轴目录",
        "=" * 60,
        "",
    ]

    with open(concat_file, "w", encoding="utf-8") as cf:
        for i, (slide, mfile, st, dur, text) in enumerate(ITEMS):
            dst_tts = os.path.join(norm_tts_dir, f"ntts_{i:03d}.mp3")
            dst_music = os.path.join(norm_music_dir, f"nmus_{i:03d}.mp3")
            d_tts = probe_duration(dst_tts)
            d_mus = probe_duration(dst_music)

            lines_index.append(f"[{fmt_ts(t_cursor)}] ({i+1:03d}/241) Slide {slide:02d} | {text} (音频 {d_mus:.1f}s)")

            for p in (dst_tts, sil_short, dst_music, sil_gap):
                safe_p = p.replace("\\", "/").replace("'", "'\\''")
                cf.write(f"file '{safe_p}'\n")
            t_cursor += d_tts + 0.35 + d_mus + 0.80

    with open(OUT_INDEX, "w", encoding="utf-8") as idx_f:
        idx_f.write("\n".join(lines_index) + "\n")
        idx_f.write(f"\n总时长：{fmt_ts(t_cursor)} ({t_cursor/60:.1f} 分钟)\n")

    print(f"Step 4/4: Concatenating into {OUT_MP3} (expected duration ~{t_cursor/60:.1f} min)...")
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
