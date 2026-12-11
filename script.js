(() => {
  const map = document.getElementById('world-map');
  const hitArea = document.getElementById('map-hit-area');
  const guessMarker = document.getElementById('guess-marker');
  const targetMarker = document.getElementById('target-marker');
  const guessLine = document.getElementById('guess-line');
  const gameLayout = document.querySelector('.game-layout');
  const gameCopy = document.querySelector('.game-copy');
  const result = document.getElementById('result');
  const resultTitle = document.getElementById('result-title');
  const resultCopy = document.getElementById('result-copy');
  const placeName = document.getElementById('place-name');
  const placeKind = document.getElementById('place-kind');
  const hintButton = document.getElementById('hint-button');
  const clueText = document.getElementById('clue-text');
  const roundLabel = document.getElementById('round-label');
  const totalScoreLabel = document.getElementById('total-score');
  const roundScoreLabel = document.getElementById('round-score');
  const nextButton = document.getElementById('next-button');
  const instruction = document.getElementById('map-instruction');
  const footerNote = document.getElementById('map-footer-note');
  const finalScreen = document.getElementById('final-screen');
  const flagScreen = document.getElementById('flag-screen');
  const flagForm = document.getElementById('flag-form');
  const countryAnswer = document.getElementById('country-answer');
  const flagArt = document.getElementById('flag-art');
  const flagTime = document.getElementById('flag-time');
  const flagTimer = document.getElementById('flag-timer');
  const flagFeedback = document.getElementById('flag-feedback');
  const flagNext = document.getElementById('flag-next');
  const flagProgress = document.getElementById('flag-progress-label');
  const flagCardStep = document.getElementById('flag-card-step');
  const flagScoreLabel = document.getElementById('flag-score');
  const flagSubmit = document.getElementById('flag-submit');
  const finalScore = document.getElementById('final-score');
  const roundList = document.getElementById('round-list');

  const destinations = [
    { id: 'tokyo', name: 'Tokyo', kind: 'City', city: 'Tokyo, Japan', latitude: 35.6762, longitude: 139.6503, clue: 'This capital city is known for its busy crossings and excellent trains.' },
    { id: 'nairobi', name: 'Nairobi', kind: 'City', city: 'Nairobi, Kenya', latitude: -1.2864, longitude: 36.8172, clue: 'This city sits close to a national park where lions roam.' },
    { id: 'cairo', name: 'Cairo', kind: 'City', city: 'Cairo, Egypt', latitude: 30.0444, longitude: 31.2357, clue: 'This large city stands beside the Nile River.' },
    { id: 'rio', name: 'Rio de Janeiro', kind: 'City', city: 'Rio de Janeiro, Brazil', latitude: -22.9068, longitude: -43.1729, clue: 'This coastal city is famous for Carnival and Sugarloaf Mountain.' },
    { id: 'sydney', name: 'Sydney', kind: 'City', city: 'Sydney, Australia', latitude: -33.8688, longitude: 151.2093, clue: 'This harbor city is home to a sail-shaped performing arts center.' },
    { id: 'lisbon', name: 'Lisbon', kind: 'City', city: 'Lisbon, Portugal', latitude: 38.7223, longitude: -9.1393, clue: 'This European capital is known for yellow trams and tiled buildings.' },
    { id: 'eiffel', name: 'the Eiffel Tower', kind: 'Landmark', city: 'Paris, France', latitude: 48.8584, longitude: 2.2945, clue: 'This iron tower was built for a world fair in 1889.' },
    { id: 'taj', name: 'the Taj Mahal', kind: 'Landmark', city: 'Agra, India', latitude: 27.1751, longitude: 78.0421, clue: 'This white marble mausoleum was built beside the Yamuna River.' },
    { id: 'liberty', name: 'the Statue of Liberty', kind: 'Landmark', city: 'New York City, United States', latitude: 40.6892, longitude: -74.0445, clue: 'This statue welcomes visitors to a famous New York harbor.' },
    { id: 'machu', name: 'Machu Picchu', kind: 'Landmark', city: 'Cusco Region, Peru', latitude: -13.1631, longitude: -72.545, clue: 'These Inca ruins sit high in the Andes Mountains.' },
    { id: 'petra', name: 'Petra', kind: 'Landmark', city: 'Ma’an Governorate, Jordan', latitude: 30.3285, longitude: 35.4444, clue: 'This ancient city is carved into rose-colored rock.' },
    { id: 'fuji', name: 'Mount Fuji', kind: 'Landmark', city: 'Honshu, Japan', latitude: 35.3606, longitude: 138.7274, clue: 'Japan’s tallest mountain has a near-symmetrical cone.' }
  ];

  const mapBounds = { width: 1000, height: 500, north: 90, south: -90 };
  const svgNS = 'http://www.w3.org/2000/svg';
  let rounds = [];
  let roundIndex = 0;
  let totalScore = 0;
  let roundResults = [];
  let hasGuessed = false;
  let flagIndex = 0;
  let flagScore = 0;
  let flagResults = [];
  let secondsLeft = 10;
  let timerId = null;
  let flagAnswered = false;

  const flags = [
    { country: 'Japan', emoji: '🇯🇵', aliases: ['japan'] },
    { country: 'Brazil', emoji: '🇧🇷', aliases: ['brazil'] },
    { country: 'Kenya', emoji: '🇰🇪', aliases: ['kenya'] },
    { country: 'Canada', emoji: '🇨🇦', aliases: ['canada'] },
    { country: 'Greece', emoji: '🇬🇷', aliases: ['greece'] }
  ];

  window.worldMapPaths.forEach((pathData) => {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', pathData);
    document.getElementById('land').appendChild(path);
  });

  function shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
  }

  function makeRounds() {
    const cities = shuffle(destinations.filter((place) => place.kind === 'City')).slice(0, 3);
    const landmarks = shuffle(destinations.filter((place) => place.kind === 'Landmark')).slice(0, 2);
    return shuffle([...cities, ...landmarks]);
  }

  function toMapPoint(latitude, longitude) {
    return {
      x: ((longitude + 180) / 360) * mapBounds.width,
      y: ((mapBounds.north - latitude) / (mapBounds.north - mapBounds.south)) * mapBounds.height
    };
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const radians = (degrees) => degrees * Math.PI / 180;
    const dLat = radians(lat2 - lat1);
    const dLon = radians(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function pointsFor(distance) {
    return Math.max(0, Math.round(5000 * (1 - Math.min(distance, 20000) / 20000)));
  }

  function formatDistance(distance) {
    if (distance < 1) return 'Less than 1 km away';
    return `${Math.round(distance).toLocaleString()} km away`;
  }

  function placeMarker(marker, point) {
    marker.setAttribute('transform', `translate(${point.x} ${point.y})`);
    marker.removeAttribute('hidden');
  }

  function resetMap() {
    guessMarker.setAttribute('hidden', '');
    targetMarker.setAttribute('hidden', '');
    guessLine.replaceChildren();
    guessLine.setAttribute('hidden', '');
    hitArea.style.cursor = 'crosshair';
  }

  function renderRound() {
    const destination = rounds[roundIndex];
    hasGuessed = false;
    gameLayout.hidden = false;
    finalScreen.hidden = true;
    flagScreen.hidden = true;
    gameCopy.classList.remove('has-result');
    result.hidden = true;
    clueText.hidden = true;
    hintButton.textContent = 'Show clue';
    hintButton.disabled = false;
    hintButton.setAttribute('aria-expanded', 'false');
    placeName.textContent = destination.name;
    placeKind.textContent = destination.kind;
    roundLabel.textContent = `ROUND 1 / 2 · MAP ${roundIndex + 1} / 5`;
    totalScoreLabel.textContent = totalScore.toLocaleString();
    nextButton.innerHTML = roundIndex === rounds.length - 1 ? 'Start flag round <span aria-hidden="true">→</span>' : 'Next place <span aria-hidden="true">→</span>';
    instruction.lastElementChild.textContent = 'Tap anywhere on the map to place your pin';
    footerNote.textContent = 'Click to drop your pin';
    map.querySelector('#map-desc').textContent = `A world map with detailed country outlines. Click to guess where ${destination.name} is located.`;
    hitArea.setAttribute('aria-label', `Place your guess for ${destination.name} on the world map`);
    resetMap();
  }

  function finishRound(event) {
    if (hasGuessed) return;
    const matrix = map.getScreenCTM();
    if (!matrix) return;

    const pointer = map.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const local = pointer.matrixTransform(matrix.inverse());
    const x = Math.max(0, Math.min(mapBounds.width, local.x));
    const y = Math.max(0, Math.min(mapBounds.height, local.y));
    const guessedLongitude = (x / mapBounds.width) * 360 - 180;
    const guessedLatitude = mapBounds.north - (y / mapBounds.height) * (mapBounds.north - mapBounds.south);
    const destination = rounds[roundIndex];
    const answer = toMapPoint(destination.latitude, destination.longitude);
    const distance = haversineKm(guessedLatitude, guessedLongitude, destination.latitude, destination.longitude);
    const score = pointsFor(distance);

    hasGuessed = true;
    totalScore += score;
    placeMarker(guessMarker, { x, y });
    placeMarker(targetMarker, answer);
    const appendLine = (x1, y1, x2, y2) => {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      guessLine.appendChild(line);
    };
    if (Math.abs(answer.x - x) > mapBounds.width / 2) {
      const wrappedAnswerX = answer.x < x ? answer.x + mapBounds.width : answer.x - mapBounds.width;
      const edgeX = wrappedAnswerX > x ? mapBounds.width : 0;
      const oppositeEdgeX = edgeX === 0 ? mapBounds.width : 0;
      const seamRatio = (edgeX - x) / (wrappedAnswerX - x);
      const seamY = y + seamRatio * (answer.y - y);
      appendLine(x, y, edgeX, seamY);
      appendLine(oppositeEdgeX, seamY, answer.x, answer.y);
    } else {
      appendLine(x, y, answer.x, answer.y);
    }
    guessLine.removeAttribute('hidden');

    resultTitle.textContent = distance < 100 ? 'Incredible pinpoint!' : distance < 1000 ? 'Nice sense of direction!' : 'Thanks for taking a guess!';
    resultCopy.textContent = `${destination.name} is in ${destination.city}. Your pin was ${formatDistance(distance)}.`;
    roundScoreLabel.textContent = score.toLocaleString();
    totalScoreLabel.textContent = totalScore.toLocaleString();
    result.hidden = false;
    gameCopy.classList.add('has-result');
    instruction.lastElementChild.textContent = 'Green is the answer; orange is your guess.';
    footerNote.textContent = 'Answer revealed';
    hitArea.setAttribute('aria-label', `Guess submitted. ${destination.name} is in ${destination.city}. Your guess was ${formatDistance(distance)}.`);
    hitArea.style.cursor = 'default';
    roundResults.push({ place: destination, score, distance });
  }

  function showFinalScore() {
    stopFlagTimer();
    gameLayout.hidden = true;
    flagScreen.hidden = true;
    finalScreen.hidden = false;
    roundLabel.textContent = 'TRIP COMPLETE';
    totalScoreLabel.textContent = totalScore.toLocaleString();
    finalScore.textContent = totalScore.toLocaleString();
    document.querySelector('.final-score-card span:last-child').textContent = 'out of 30,000 points';
    roundList.replaceChildren();
    [...roundResults, ...flagResults].forEach(({ place, score, distance, flag }) => {
      const item = document.createElement('li');
      const name = document.createElement('span');
      const detail = document.createElement('small');
      const points = document.createElement('strong');
      name.textContent = flag ? `${flag.emoji} ${flag.country}` : place.name;
      detail.textContent = flag ? 'Flag round' : `${place.kind} · ${formatDistance(distance)}`;
      points.textContent = score.toLocaleString();
      item.append(name, detail, points);
      roundList.append(item);
    });
    document.getElementById('replay-button').focus();
  }

  function advanceRound() {
    if (!hasGuessed) return;
    if (roundIndex === rounds.length - 1) {
      startFlagRound();
      return;
    }
    roundIndex += 1;
    renderRound();
  }

  function startGame() {
    rounds = makeRounds();
    roundIndex = 0;
    totalScore = 0;
    roundResults = [];
    flagResults = [];
    flagScore = 0;
    roundLabel.textContent = 'ROUND 1 / 2';
    document.querySelector('.final-score-card span:last-child').textContent = 'out of 30,000 points';
    renderRound();
    document.getElementById('map-hit-area').focus();
  }

  function stopFlagTimer() {
    if (timerId !== null) window.clearInterval(timerId);
    timerId = null;
  }

  function startFlagRound() {
    gameLayout.hidden = true;
    finalScreen.hidden = true;
    flagScreen.hidden = false;
    roundLabel.textContent = 'ROUND 2 / 2';
    totalScoreLabel.textContent = totalScore.toLocaleString();
    flagIndex = 0;
    flagScore = 0;
    flagResults = [];
    renderFlag();
  }

  function renderFlag() {
    stopFlagTimer();
    const flag = flags[flagIndex];
    flagAnswered = false;
    secondsLeft = 10;
    flagTime.textContent = secondsLeft;
    flagTimer.classList.remove('is-low');
    flagProgress.textContent = `FLAG ${flagIndex + 1} / ${flags.length}`;
    flagCardStep.textContent = `${String(flagIndex + 1).padStart(2, '0')} / ${String(flags.length).padStart(2, '0')}`;
    flagScoreLabel.textContent = flagScore.toLocaleString();
    flagArt.textContent = flag.emoji;
    flagFeedback.textContent = 'Type a country name and press Enter.';
    flagFeedback.className = 'flag-feedback';
    flagForm.hidden = false;
    countryAnswer.disabled = false;
    flagSubmit.disabled = false;
    countryAnswer.value = '';
    flagNext.hidden = true;
    flagNext.textContent = flagIndex === flags.length - 1 ? 'See final score →' : 'Next flag →';
    countryAnswer.focus();
    timerId = window.setInterval(() => {
      secondsLeft -= 1;
      flagTime.textContent = secondsLeft;
      if (secondsLeft <= 3) flagTimer.classList.add('is-low');
      if (secondsLeft <= 0) resolveFlag(false, true);
    }, 1000);
  }

  function resolveFlag(correct, timedOut = false) {
    if (flagAnswered) return;
    flagAnswered = true;
    stopFlagTimer();
    const flag = flags[flagIndex];
    const earned = correct ? 1000 : 0;
    flagScore += earned;
    totalScore += earned;
    flagScoreLabel.textContent = flagScore.toLocaleString();
    totalScoreLabel.textContent = totalScore.toLocaleString();
    countryAnswer.disabled = true;
    flagSubmit.disabled = true;
    if (correct) {
      flagFeedback.textContent = `Correct! ${flag.country} earns 1,000 points.`;
      flagFeedback.className = 'flag-feedback is-correct';
    } else {
      flagFeedback.textContent = timedOut ? `Time’s up! The answer was ${flag.country}.` : `Not quite. The answer was ${flag.country}.`;
      flagFeedback.className = 'flag-feedback is-wrong';
    }
    flagResults.push({ flag, score: earned });
    flagNext.hidden = false;
  }

  function advanceFlag() {
    if (!flagAnswered) return;
    if (flagIndex === flags.length - 1) {
      showFinalScore();
      return;
    }
    flagIndex += 1;
    renderFlag();
  }

  hintButton.addEventListener('click', () => {
    clueText.textContent = rounds[roundIndex].clue;
    clueText.hidden = false;
    hintButton.textContent = 'Clue revealed';
    hintButton.disabled = true;
    hintButton.setAttribute('aria-expanded', 'true');
  });

  hitArea.addEventListener('click', finishRound);
  hitArea.addEventListener('keydown', (event) => {
    if (hasGuessed || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    const rect = map.getBoundingClientRect();
    hitArea.dispatchEvent(new MouseEvent('click', { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }));
  });
  nextButton.addEventListener('click', advanceRound);
  flagForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = countryAnswer.value.trim().toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const correct = flags[flagIndex].aliases.some((alias) => alias.replace(/[^\p{L}\p{N}]/gu, '') === answer);
    resolveFlag(correct);
  });
  flagNext.addEventListener('click', advanceFlag);
  document.getElementById('replay-button').addEventListener('click', startGame);

  startGame();
})();
