// DOM HUD for EMBERLIGHT: score, wave chips, lives, flares, combo and
// heat bars, the boss bar, wave banners and the title / game-over
// cards. All numbers use tabular figures so the score never jitters.

function el(id) {
  return document.getElementById(id);
}

function pad6(n) {
  return String(Math.max(0, Math.floor(n))).padStart(6, '0');
}

const LAMP_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3"/><path d="M8 21h8"/><path d="M9 21l1-9h4l1 9"/><path d="M9.5 12h5"/><circle cx="12" cy="8.5" r="1.6"/></svg>';

export function initHud() {
  return {
    score: el('score'),
    best: el('best'),
    waveNum: el('wave-num'),
    waveName: el('wave-name'),
    left: el('left'),
    lives: el('lives'),
    flares: el('flares'),
    combo: el('combo'),
    comboBar: el('combo-bar'),
    heatBar: el('heat-bar'),
    heatLabel: el('heat-label'),
    bossWrap: el('boss-wrap'),
    bossBar: el('boss-bar'),
    banner: el('banner'),
    bannerWave: el('banner-wave'),
    bannerName: el('banner-name'),
    bannerTip: el('banner-tip'),
    titleCard: el('title-card'),
    overCard: el('over-card'),
    overScore: el('over-score'),
    overWave: el('over-wave'),
    overKills: el('over-kills'),
    overBest: el('over-best'),
    overReason: el('over-reason'),
    pauseTag: el('pause-tag'),
    muteTag: el('mute-tag'),
  };
}

export function syncHud(hud, G) {
  hud.score.textContent = pad6(G.score);
  hud.best.textContent = `BEST ${pad6(Math.max(G.best, G.score))}`;
  hud.waveNum.textContent = String(G.wave);
  hud.waveName.textContent = G.waveName;
  hud.left.textContent = String(G.moths.length + G.pending.length);
  hud.flares.textContent = String(G.flares);
  let lamps = '';
  for (let i = 0; i < Math.max(G.lives, 3); i += 1) {
    lamps += `<span class="lamp${i < G.lives ? '' : ' spent'}">${LAMP_ICON}</span>`;
  }
  if (hud.lives.innerHTML !== lamps) hud.lives.innerHTML = lamps;
  const mult = G.multiplier;
  hud.combo.textContent = `x${mult}`;
  const chainFrac = G.chain > 0 ? Math.max(0, G.chainTimer / 2.2) : 0;
  hud.comboBar.style.width = `${(chainFrac * 100).toFixed(1)}%`;
  hud.heatBar.style.width = `${(G.heat * 100).toFixed(1)}%`;
  hud.heatBar.className = G.overheated ? 'bar-fill out' : G.heat > 0.68 ? 'bar-fill hot' : 'bar-fill';
  hud.heatLabel.textContent = G.overheated ? 'OUT' : G.heat > 0.68 ? 'HOT' : 'OK';
  hud.heatLabel.className = G.overheated || G.heat > 0.68 ? 'heat-state hot' : 'heat-state';
  const boss = G.moths.find((m) => m.kind === 'storm');
  if (boss) {
    hud.bossWrap.classList.remove('hidden');
    hud.bossBar.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100).toFixed(1)}%`;
  } else {
    hud.bossWrap.classList.add('hidden');
  }
}

export function showBanner(hud, wave, name, tip) {
  hud.bannerWave.textContent = `WAVE ${wave}`;
  hud.bannerName.textContent = name;
  hud.bannerTip.textContent = tip;
  hud.banner.classList.remove('hidden');
  hud.banner.classList.remove('banner-in');
  void hud.banner.offsetWidth;
  hud.banner.classList.add('banner-in');
}

export function hideBanner(hud) {
  hud.banner.classList.add('hidden');
}

export function showTitle(hud) {
  hud.titleCard.classList.remove('hidden');
  hud.overCard.classList.add('hidden');
}

export function hideCards(hud) {
  hud.titleCard.classList.add('hidden');
  hud.overCard.classList.add('hidden');
}

export function showGameOver(hud, G) {
  hud.overScore.textContent = pad6(G.score);
  hud.overWave.textContent = String(G.wave);
  hud.overKills.textContent = String(G.kills);
  hud.overBest.textContent = pad6(Math.max(G.best, G.score));
  hud.overReason.textContent = G.deathReason || 'The lamp went dark.';
  hud.overCard.classList.remove('hidden');
  hud.titleCard.classList.add('hidden');
}

export function setPaused(hud, paused) {
  hud.pauseTag.classList.toggle('hidden', !paused);
}

export function setMuted(hud, muted) {
  hud.muteTag.classList.toggle('hidden', !muted);
}
