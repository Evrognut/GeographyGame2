(() => {
  const map = document.getElementById('world-map');
  const hitArea = document.getElementById('map-hit-area');
  const guessMarker = document.getElementById('guess-marker');
  const targetMarker = document.getElementById('target-marker');
  const guessLine = document.getElementById('guess-line');
  const result = document.getElementById('result');
  const resultTitle = document.getElementById('result-title');
  const resultCopy = document.getElementById('result-copy');
  const scoreValue = document.getElementById('score-value');
  const gameCopy = document.querySelector('.game-copy');
  const instruction = document.getElementById('map-instruction');

  const destination = { name: 'Eiffel Tower', city: 'Paris, France', latitude: 48.8584, longitude: 2.2945 };
  const svgNS = 'http://www.w3.org/2000/svg';
  const mapBounds = { width: 1000, height: 500, north: 85, south: -60 };
  let hasGuessed = false;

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

  function formatDistance(distance) {
    if (distance < 1) return 'Less than 1 km away';
    return `${Math.round(distance).toLocaleString()} km away`;
  }

  function pointsFor(distance) {
    return Math.max(0, Math.round(5000 * (1 - Math.min(distance, 20000) / 20000)));
  }

  function placeMarker(marker, point) {
    marker.setAttribute('transform', `translate(${point.x} ${point.y})`);
    marker.removeAttribute('hidden');
  }

  function onGuess(event) {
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
    const answer = toMapPoint(destination.latitude, destination.longitude);
    const distance = haversineKm(guessedLatitude, guessedLongitude, destination.latitude, destination.longitude);
    const score = pointsFor(distance);

    hasGuessed = true;
    placeMarker(guessMarker, { x, y });
    placeMarker(targetMarker, answer);
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', x);
    line.setAttribute('y1', y);
    line.setAttribute('x2', answer.x);
    line.setAttribute('y2', answer.y);
    guessLine.appendChild(line);
    guessLine.removeAttribute('hidden');

    resultTitle.textContent = distance < 100 ? 'Incredible pinpoint!' : distance < 1000 ? 'Nice sense of direction!' : 'Thanks for taking a guess!';
    resultCopy.textContent = `${destination.name} is in ${destination.city}. Your pin was ${formatDistance(distance)}.`;
    scoreValue.textContent = score.toLocaleString();
    result.hidden = false;
    gameCopy.classList.add('has-result');
    instruction.textContent = 'The green pin shows the answer. The orange pin is your guess.';
    hitArea.setAttribute('aria-label', `Guess submitted. ${destination.name} is in ${destination.city}. Your guess was ${formatDistance(distance)}.`);
    hitArea.style.cursor = 'default';
  }

  hitArea.addEventListener('click', onGuess);
  hitArea.addEventListener('keydown', (event) => {
    if (hasGuessed || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    const rect = map.getBoundingClientRect();
    const center = new MouseEvent('click', { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 });
    hitArea.dispatchEvent(center);
  });
})();
