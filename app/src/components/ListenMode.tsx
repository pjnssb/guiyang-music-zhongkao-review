import React, { useMemo, useState } from 'react';
import {
  Play,
  Pause,
  Search,
  Eye,
  EyeOff,
  Music2,
  ListMusic,
  Sparkles,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { INSTRUMENTS, MODULES, TRACKS } from '../data/catalog';
import { AudioTrack, ModuleId } from '../types';
import { AudioBar, LoopMode, PlayableItem } from './AudioBar';
import { assetUrl } from '../utils/assetUrl';

export const ListenMode: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>('instrument');
  const [instOriginFilter, setInstOriginFilter] = useState<'all' | '中国民族乐器' | '西洋乐器'>('all');
  const [search, setSearch] = useState('');
  const [blindMode, setBlindMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const [queue, setQueue] = useState<PlayableItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopMode, setLoopMode] = useState<LoopMode>('list');
  const [lightbox, setLightbox] = useState<{ title: string; image: string } | null>(null);

  const filteredInstruments = useMemo(() => {
    return INSTRUMENTS.filter((inst) => {
      if (instOriginFilter !== 'all' && inst.origin !== instOriginFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.family.toLowerCase().includes(q) ||
        (inst.pieceName && inst.pieceName.toLowerCase().includes(q)) ||
        inst.timbreNote.toLowerCase().includes(q)
      );
    });
  }, [instOriginFilter, search]);

  const filteredTracks = useMemo(() => {
    return TRACKS.filter((t) => {
      if (t.moduleId !== activeModule) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.composerOrArtist && t.composerOrArtist.toLowerCase().includes(q)) ||
        t.examTip.toLowerCase().includes(q)
      );
    });
  }, [activeModule, search]);

  const groupedTracks = useMemo(() => {
    const map = new Map<string, AudioTrack[]>();
    for (const t of filteredTracks) {
      const list = map.get(t.category) || [];
      list.push(t);
      map.set(t.category, list);
    }
    return Array.from(map.entries());
  }, [filteredTracks]);

  const buildModuleQueue = (): PlayableItem[] => {
    if (activeModule === 'instrument') {
      return filteredInstruments.map((inst) => ({
        id: `inst-solo-${inst.id}`,
        title: `${inst.name}（独奏音色）`,
        subtitle: `${inst.origin} · ${inst.family}`,
        audioUrl: inst.soloAudio,
        image: inst.image,
        examTip: inst.timbreNote,
      }));
    }
    return filteredTracks.map((t) => ({
      id: t.id,
      title: t.title,
      subtitle: `${t.category}${t.composerOrArtist ? ` · ${t.composerOrArtist}` : ''}`,
      audioUrl: t.audioUrl,
      scoreImage: t.scoreImage,
      examTip: t.examTip,
    }));
  };

  const currentTrackId = currentIndex >= 0 && queue[currentIndex] ? queue[currentIndex].id : null;

  const playSingleItem = (item: PlayableItem, allItems: PlayableItem[]) => {
    const idx = allItems.findIndex((x) => x.id === item.id);
    if (currentTrackId === item.id) {
      setIsPlaying((p) => !p);
      return;
    }
    setQueue(allItems);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setIsPlaying(true);
  };

  const handlePlayAllModule = () => {
    const list = buildModuleQueue();
    if (list.length === 0) return;
    setQueue(list);
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleToggleBlind = () => {
    setBlindMode((b) => !b);
    setRevealedIds(new Set());
  };

  const activeMeta = MODULES.find((m) => m.id === activeModule)!;

  return (
    <div className="listen-container">
      {/* Module Tabs */}
      <div className="module-tabs">
        {MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`module-tab ${activeModule === m.id ? 'active' : ''}`}
            onClick={() => {
              setActiveModule(m.id);
              setSearch('');
            }}
          >
            <span className="module-code">{m.code}</span>
            <span>{m.title}</span>
          </button>
        ))}
      </div>

      {/* Header & Controls */}
      <div className="listen-toolbar">
        <div>
          <h2 className="section-title">
            <span className="badge-code" style={{ backgroundColor: activeMeta.accent }}>
              考点 {activeMeta.code}
            </span>
            {activeMeta.title}
          </h2>
          <p className="section-sub">{activeMeta.subtitle}</p>
        </div>

        <div className="toolbar-actions">
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索曲目、乐器、作曲家..."
            />
          </div>

          <button
            type="button"
            className={`toggle-pill ${blindMode ? 'active' : ''}`}
            onClick={handleToggleBlind}
            title="隐藏曲名与乐器名，练耳盲听自测"
          >
            {blindMode ? <EyeOff size={15} /> : <Eye size={15} />}
            {blindMode ? '盲听模式：开' : '盲听模式：关'}
          </button>

          <button type="button" className="primary-btn" onClick={handlePlayAllModule}>
            <ListMusic size={16} />
            连播本模块全部音频
          </button>
        </div>
      </div>

      {/* Instrument Module View */}
      {activeModule === 'instrument' ? (
        <>
          <div className="subfilter-row">
            {(['all', '中国民族乐器', '西洋乐器'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-chip ${instOriginFilter === f ? 'active' : ''}`}
                onClick={() => setInstOriginFilter(f)}
              >
                {f === 'all' ? `全部乐器 (${INSTRUMENTS.length})` : f}
              </button>
            ))}
          </div>

          <div className="instrument-grid">
            {filteredInstruments.map((inst) => {
              const soloId = `inst-solo-${inst.id}`;
              const pieceId = `inst-piece-${inst.id}`;
              const isPlayingSolo = currentTrackId === soloId && isPlaying;
              const isPlayingPiece = currentTrackId === pieceId && isPlaying;
              const isRevealed = !blindMode || revealedIds.has(soloId) || revealedIds.has(pieceId);

              const allQueue = buildModuleQueue();

              return (
                <div key={inst.id} className="inst-card">
                  <div
                    className="inst-photo-wrap"
                    onClick={() =>
                      isRevealed && setLightbox({ title: `${inst.name}（${inst.family}）`, image: inst.image })
                    }
                  >
                    <img src={assetUrl(inst.image)} alt={isRevealed ? inst.name : '乐器图片'} loading="lazy" />
                    <span className="inst-family-badge">
                      {isRevealed ? inst.family : '盲听辨音中'}
                    </span>
                  </div>

                  <div className="inst-body">
                    <div className="inst-title-row">
                      <h3>{isRevealed ? inst.name : '？？？乐器'}</h3>
                      {blindMode && !isRevealed && (
                        <button
                          type="button"
                          className="chip-btn"
                          onClick={() => handleReveal(soloId)}
                        >
                          揭晓
                        </button>
                      )}
                    </div>

                    <p className="inst-note">
                      {isRevealed ? inst.timbreNote : '点击下方播放音色，根据音色与外形判断该乐器！'}
                    </p>

                    <div className="inst-actions">
                      <button
                        type="button"
                        className={`play-pill ${isPlayingSolo ? 'playing' : ''}`}
                        onClick={() =>
                          playSingleItem(
                            {
                              id: soloId,
                              title: `${inst.name}（独奏音色）`,
                              subtitle: `${inst.origin} · ${inst.family}`,
                              audioUrl: inst.soloAudio,
                              image: inst.image,
                              examTip: inst.timbreNote,
                            },
                            allQueue
                          )
                        }
                      >
                        {isPlayingSolo ? <Pause size={14} /> : <Play size={14} />}
                        独奏音色
                      </button>

                      {inst.pieceAudio && (
                        <button
                          type="button"
                          className={`play-pill secondary ${isPlayingPiece ? 'playing' : ''}`}
                          onClick={() =>
                            playSingleItem(
                              {
                                id: pieceId,
                                title: `${inst.name} · ${inst.pieceName}`,
                                subtitle: `${inst.family}代表名曲`,
                                audioUrl: inst.pieceAudio!,
                                image: inst.image,
                                examTip: inst.timbreNote,
                              },
                              [
                                {
                                  id: pieceId,
                                  title: `${inst.name} · ${inst.pieceName}`,
                                  subtitle: `${inst.family}代表名曲`,
                                  audioUrl: inst.pieceAudio!,
                                  image: inst.image,
                                },
                                ...allQueue,
                              ]
                            )
                          }
                        >
                          {isPlayingPiece ? <Pause size={14} /> : <Music2 size={14} />}
                          {isRevealed ? inst.pieceName : '代表名曲'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Grouped Audio Tracks View */
        <div className="track-groups">
          {groupedTracks.map(([category, tracks]) => (
            <section key={category} className="track-group">
              <div className="group-header">
                <h3>{category}</h3>
                <span className="group-count">{tracks.length} 段音频</span>
              </div>
              <div className="track-list">
                {tracks.map((track) => {
                  const active = currentTrackId === track.id;
                  const playingHere = active && isPlaying;
                  const isRevealed = !blindMode || revealedIds.has(track.id);
                  const allQueue = buildModuleQueue();

                  return (
                    <div key={track.id} className={`track-card ${active ? 'active' : ''}`}>
                      <button
                        type="button"
                        className={`track-play-btn ${playingHere ? 'playing' : ''}`}
                        onClick={() =>
                          playSingleItem(
                            {
                              id: track.id,
                              title: track.title,
                              subtitle: `${track.category}${track.composerOrArtist ? ` · ${track.composerOrArtist}` : ''}`,
                              audioUrl: track.audioUrl,
                              scoreImage: track.scoreImage,
                              examTip: track.examTip,
                            },
                            allQueue
                          )
                        }
                        aria-label={`播放 ${track.title}`}
                      >
                        {playingHere ? <Pause size={18} /> : <Play size={18} />}
                      </button>

                      <div className="track-info">
                        <div className="track-title-line">
                          <span className="track-title">
                            {isRevealed ? track.title : '🎧 盲听音频（先听再揭晓）'}
                          </span>
                          {track.composerOrArtist && isRevealed && (
                            <span className="composer-badge">{track.composerOrArtist}</span>
                          )}
                          {blindMode && !isRevealed && (
                            <button
                              type="button"
                              className="chip-btn"
                              onClick={() => handleReveal(track.id)}
                            >
                              揭晓曲名
                            </button>
                          )}
                        </div>
                        <p className="track-tip">
                          <Sparkles size={13} className="tip-icon" />
                          {isRevealed ? track.examTip : '考场磨耳朵提示：听辨速度、节拍、演唱/演奏形式与地方风格。'}
                        </p>
                      </div>

                      {track.scoreImage && isRevealed && (
                        <button
                          type="button"
                          className="score-thumb-btn"
                          onClick={() => setLightbox({ title: track.title, image: track.scoreImage! })}
                          title="查看乐谱/节奏图"
                        >
                          <ImageIcon size={15} />
                          <span>乐谱</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Persistent Audio Player Bar */}
      <AudioBar
        queue={queue}
        currentIndex={currentIndex}
        isPlaying={isPlaying}
        blindMode={blindMode}
        revealedIds={revealedIds}
        loopMode={loopMode}
        onPlayPause={() => setIsPlaying((p) => !p)}
        onSelectIndex={(idx) => {
          setCurrentIndex(idx);
          setIsPlaying(true);
        }}
        onChangeLoopMode={() =>
          setLoopMode((m) => (m === 'list' ? 'one' : m === 'one' ? 'shuffle' : 'list'))
        }
        onRevealCurrent={handleReveal}
        onOpenScore={(title, image) => setLightbox({ title, image })}
        onEndedNext={() => {
          if (queue.length === 0) return;
          if (loopMode === 'shuffle' && queue.length > 1) {
            let r = Math.floor(Math.random() * queue.length);
            if (r === currentIndex) r = (r + 1) % queue.length;
            setCurrentIndex(r);
          } else {
            setCurrentIndex((currentIndex + 1) % queue.length);
          }
          setIsPlaying(true);
        }}
      />

      {/* Lightbox Modal for Score / Instrument Image */}
      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4>{lightbox.title}</h4>
              <button type="button" className="icon-btn" onClick={() => setLightbox(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-img-wrap">
              <img src={assetUrl(lightbox.image)} alt={lightbox.title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
