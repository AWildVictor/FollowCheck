const followingInput = document.getElementById('followingInput');
const followersInput = document.getElementById('followersInput');
const followingFile = document.getElementById('followingFile');
const followersFile = document.getElementById('followersFile');
const compareBtn = document.getElementById('compareBtn');
const errorEl = document.getElementById('error');
const notFollowingBackList = document.getElementById('notFollowingBack');
const notFollowedBackList = document.getElementById('notFollowedBack');

followingFile.addEventListener('change', () => handleFileLoad(followingFile, followingInput));
followersFile.addEventListener('change', () => handleFileLoad(followersFile, followersInput));
compareBtn.addEventListener('click', submitLists);

async function submitLists() {
  const following = parseList(followingInput.value);
  const followers = parseList(followersInput.value);

  clearError();

  if (!following.length || !followers.length) {
    showError('Both lists must include at least one username.');
    return;
  }

  try {
    const response = await fetch('/api/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ following, followers }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'Unable to compare lists.');
      return;
    }

    renderList(notFollowingBackList, data.notFollowingBack);
    renderList(notFollowedBackList, data.notFollowedBack);
  } catch (err) {
    showError('Network error. Please try again.');
    console.error(err);
  }
}

function parseList(text) {
  return text
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function renderList(element, items) {
  element.innerHTML = '';

  if (!items.length) {
    const empty = document.createElement('li');
    empty.textContent = 'No accounts found.';
    element.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    element.appendChild(li);
  });
}

function handleFileLoad(input, targetTextarea) {
  const [file] = input.files;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    targetTextarea.value = e.target.result;
  };
  reader.onerror = () => {
    showError('Could not read the selected file.');
  };
  reader.readAsText(file);
}

function showError(message) {
  errorEl.textContent = message;
}

function clearError() {
  errorEl.textContent = '';
}
