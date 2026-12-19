import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCarouselScrollTarget,
  computeSmoothScrollStep,
  getNavIndicatorIndex,
  resolveActiveSection,
  resolveReelPlaybackState,
  toggleReelAudioId,
} from './portfolio';

test('resolveActiveSection selects section with highest intersection ratio', () => {
  const active = resolveActiveSection([
    { id: 'top', ratio: 0.12, top: -620 },
    { id: 'portfolio', ratio: 0.68, top: 80 },
    { id: 'vision', ratio: 0, top: 920 },
  ]);
  assert.equal(active, 'portfolio');
});

test('resolveActiveSection breaks close ratio ties by proximity to viewport top', () => {
  const active = resolveActiveSection([
    { id: 'portfolio', ratio: 0.42, top: -240 },
    { id: 'vision', ratio: 0.44, top: 40 },
  ]);
  assert.equal(active, 'vision');
});

test('resolveActiveSection falls back when nothing intersects', () => {
  assert.equal(resolveActiveSection([], 'contact'), 'contact');
  assert.equal(
    resolveActiveSection([{ id: 'top', ratio: 0, top: -900 }], 'portfolio'),
    'portfolio'
  );
});

test('toggleReelAudioId enforces single-audio coordination across reels', () => {
  const step1 = toggleReelAudioId(null, 'events-1');
  assert.equal(step1, 'events-1');

  const step2 = toggleReelAudioId(step1, 'delivery-3');
  assert.equal(step2, 'delivery-3');

  const step3 = toggleReelAudioId(step2, 'delivery-3');
  assert.equal(step3, null);
});

test('computeCarouselScrollTarget clamps scroll position cleanly', () => {
  assert.equal(
    computeCarouselScrollTarget({
      currentScrollLeft: 0,
      maxScrollLeft: 1000,
      direction: 'prev',
      stepPx: 300,
    }),
    0
  );
  assert.equal(
    computeCarouselScrollTarget({
      currentScrollLeft: 850,
      maxScrollLeft: 1000,
      direction: 'next',
      stepPx: 300,
    }),
    1000
  );
  assert.equal(
    computeCarouselScrollTarget({
      currentScrollLeft: 200,
      maxScrollLeft: 1000,
      direction: 'next',
      stepPx: 320,
    }),
    520
  );
});

test('getNavIndicatorIndex maps sections to dock and navbar indices', () => {
  assert.equal(getNavIndicatorIndex('top'), 0);
  assert.equal(getNavIndicatorIndex('portfolio'), 1);
  assert.equal(getNavIndicatorIndex('vision'), 2);
  assert.equal(getNavIndicatorIndex('contact'), 3);
});

test('computeSmoothScrollStep eases monotonically and clamps targets', () => {
  const mid = computeSmoothScrollStep({
    startY: 0,
    targetY: 1000,
    elapsedMs: 250,
    durationMs: 500,
  });
  assert.equal(mid.done, false);
  assert.equal(mid.nextY, 875);

  const end = computeSmoothScrollStep({
    startY: 0,
    targetY: 3362.4,
    elapsedMs: 500,
    durationMs: 500,
  });
  assert.equal(end.done, true);
  assert.equal(end.nextY, 3362);

  const negative = computeSmoothScrollStep({
    startY: 400,
    targetY: -50,
    elapsedMs: 0,
    durationMs: 0,
  });
  assert.equal(negative.done, true);
  assert.equal(negative.nextY, 0);
});

test('resolveReelPlaybackState pauses click-to-play video reels when toggled off', () => {
  const base = {
    hasVideoSrc: true,
    hasEmbedSrc: false,
    blurThumbnail: true,
    videoError: false,
    embedError: false,
    categoryInView: true,
    cardInView: true,
    isTabHidden: false,
  };

  // Before first click: stays on blurred thumbnail, not mounted or playing
  const initial = resolveReelPlaybackState({
    ...base,
    mediaStarted: false,
    isPlaying: true,
    isActiveVideo: true,
  });
  assert.equal(initial.isWaitingForMediaStart, true);
  assert.equal(initial.shouldMountVideo, false);
  assert.equal(initial.shouldPlayVideo, false);

  // After user clicks Play (even on a non-first visible card): mounts and plays
  const playingSecondary = resolveReelPlaybackState({
    ...base,
    mediaStarted: true,
    isPlaying: true,
    isActiveVideo: false,
  });
  assert.equal(playingSecondary.isWaitingForMediaStart, false);
  assert.equal(playingSecondary.shouldMountVideo, true);
  assert.equal(playingSecondary.shouldPlayVideo, true);

  // After user clicks Pause: stays mounted on current frame, stops playing
  const paused = resolveReelPlaybackState({
    ...base,
    mediaStarted: true,
    isPlaying: false,
    isActiveVideo: true,
  });
  assert.equal(paused.shouldMountVideo, true);
  assert.equal(paused.shouldPlayVideo, false);

  // Hidden tab pauses playback even if user left it playing
  const hiddenTab = resolveReelPlaybackState({
    ...base,
    mediaStarted: true,
    isPlaying: true,
    isActiveVideo: true,
    isTabHidden: true,
  });
  assert.equal(hiddenTab.shouldPlayVideo, false);

  // Non-blurred autoplay videos still enforce single active video
  const inactiveAutoplay = resolveReelPlaybackState({
    ...base,
    blurThumbnail: false,
    mediaStarted: false,
    isPlaying: true,
    isActiveVideo: false,
  });
  assert.equal(inactiveAutoplay.shouldMountVideo, true);
  assert.equal(inactiveAutoplay.shouldPlayVideo, false);
});

