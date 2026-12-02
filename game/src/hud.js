// DOM HUD for EMBERLIGHT: score, wave chips, lantern upgrade chips,
// the next-storm countdown, lives, flares, combo and heat bars, the
// boss bar, wave banners and the title / game-over cards. All numbers
// use tabular figures so the score never jitters.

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
    upWide: el('up-wide'),
    upCool: el('up-cool'),
    upCore: el('up-core'),
    nextStorm: el('next-storm'),
    lives: el('lives'),
    flares: el('flares'),
    combo: el('combo'),
    rushTag: el('rush-tag'),
    comboBar: el('combo-bar'),
    heatBar: el('heat-bar'),
    heatLabel: el('heat-label'),
    bossWrap: el('boss-wrap'),
    bossLabel: el('boss-label'),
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
    overChain: el('over-chain'),
    overGrazes: el('over-grazes'),
    overPerfect: el('over-perfect'),
    overUpgrades: el('over-upgrades'),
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
  const up = G.upgrades || { wide: 0, cool: 0, core: 0 };
  hud.upWide.textContent = `WIDE LENS Lv${up.wide}`;
  hud.upCool.textContent = `COOL COIL Lv${up.cool}`;
  hud.upCore.textContent = `EMBER CORE Lv${up.core}`;
  hud.upWide.className = up.wide > 0 ? 'up-chip' : 'up-chip dim';
  hud.upCool.className = up.cool > 0 ? 'up-chip' : 'up-chip dim';
  hud.upCore.className = up.core > 0 ? 'up-chip' : 'up-chip dim';
  const bossHere = G.moths.some((m) => m.kind === 'storm');
  if (bossHere) {
    hud.nextStorm.textContent = 'STORM MOTH NOW';
  } else {
    const toStorm = (5 - (G.wave % 5)) % 5 || 5;
    hud.nextStorm.textContent = toStorm === 1 ? 'STORM IN 1 WAVE' : `STORM IN ${toStorm} WAVES`;
  }
  const mult = G.multiplier;
  hud.combo.textContent = G.chain > 0 ? `x${mult} · CHAIN ${G.chain}` : `x${mult}`;
  hud.rushTag.classList.toggle('hidden', mult < 5);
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
    hud.bossLabel.textContent = boss.state === 'telegraph' || boss.state === 'charge' ? 'STORM MOTH — CHARGING!' : 'STORM MOTH';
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
  hud.overChain.textContent = String(G.bestChain || 0);
  hud.overGrazes.textContent = String(G.grazes || 0);
  hud.overPerfect.textContent = String(G.perfectWaves || 0);
  const up = G.upgrades || { wide: 0, cool: 0, core: 0 };
  hud.overUpgrades.textContent = `Lantern: WIDE LENS Lv${up.wide} · COOL COIL Lv${up.cool} · EMBER CORE Lv${up.core}`;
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
