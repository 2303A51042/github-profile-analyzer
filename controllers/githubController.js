const axios = require("axios");
const db = require("../config/db");

// Analyze GitHub profile and save to MySQL
exports.analyzeProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const response = await axios.get(
      `https://api.github.com/users/${username}`
    );

    const user = response.data;

    const sql = `
      INSERT INTO github_profiles
      (username, name, bio, followers, following, public_repos, location, profile_url, avatar_url, created_at_github)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
      name=VALUES(name),
      bio=VALUES(bio),
      followers=VALUES(followers),
      following=VALUES(following),
      public_repos=VALUES(public_repos),
      location=VALUES(location),
      profile_url=VALUES(profile_url),
      avatar_url=VALUES(avatar_url),
      created_at_github=VALUES(created_at_github);
    `;

    db.query(
      sql,
      [
        user.login,
        user.name,
        user.bio,
        user.followers,
        user.following,
        user.public_repos,
        user.location,
        user.html_url,
        user.avatar_url,
        new Date(user.created_at),
      ],
      (err) => {
        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          message: "Profile analyzed successfully!",
          data: user,
        });
      }
    );
  } catch (error) {
    res.status(404).json({
      message: "GitHub user not found",
    });
  }
};

// Get all analyzed profiles
exports.getAllProfiles = (req, res) => {
  db.query("SELECT * FROM github_profiles", (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
};

// Get one profile
exports.getProfile = (req, res) => {
  const { username } = req.params;

  db.query(
    "SELECT * FROM github_profiles WHERE username=?",
    [username],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json(result);
    }
  );
};