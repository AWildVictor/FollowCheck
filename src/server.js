import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/api/compare', (req, res) => {
  const { following, followers } = req.body || {};

  if (!Array.isArray(following) || !Array.isArray(followers)) {
    return res.status(400).json({ error: 'Lists must be arrays.' });
  }

  const parsedFollowing = sanitizeList(following);
  const parsedFollowers = sanitizeList(followers);

  if (parsedFollowing.length === 0 || parsedFollowers.length === 0) {
    return res.status(400).json({ error: 'Both lists must include at least one account.' });
  }

  const notFollowingBack = difference(parsedFollowing, parsedFollowers);
  const notFollowedBack = difference(parsedFollowers, parsedFollowing);

  return res.json({ notFollowingBack, notFollowedBack });
});

app.listen(port, () => {
  console.log(`FollowCheck server running at http://localhost:${port}`);
});

function sanitizeList(list) {
  return Array.from(
    new Set(
      list
        .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
        .filter((entry) => entry.length > 0)
    )
  );
}

function difference(source, comparator) {
  const comparatorSet = new Set(comparator);
  return source.filter((item) => !comparatorSet.has(item));
}
