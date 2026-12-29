// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const { db } = require('./_database');

let ready;
function ensureTable() {
  if (!ready) {
    ready = Promise.all([db().query(`CREATE TABLE IF NOT EXISTS messages (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      sender VARCHAR(20) NOT NULL,
      receiver VARCHAR(20) NOT NULL,
      body MEDIUMTEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_sr (sender, receiver, id),
      INDEX idx_rs (receiver, sender, id))`),
      db().query(`CREATE TABLE IF NOT EXISTS push_subs (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        phone VARCHAR(20) NOT NULL,
        hash CHAR(64) NOT NULL UNIQUE,
        sub TEXT NOT NULL,
        INDEX idx_p (phone))`),
      db().query(`CREATE TABLE IF NOT EXISTS saved_contacts (
        owner VARCHAR(20) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        PRIMARY KEY (owner, phone),
        INDEX idx_phone (phone))`),
      db().query(`CREATE TABLE IF NOT EXISTS blocks (
        blocker VARCHAR(20) NOT NULL,
        blocked VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (blocker, blocked),
        INDEX idx_blocked (blocked))`),
      db().query(`CREATE TABLE IF NOT EXISTS reports (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        reporter VARCHAR(20) NOT NULL,
        reported VARCHAR(40) NOT NULL,
        text VARCHAR(2000) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)`),
      db().query(`CREATE TABLE IF NOT EXISTS user_keys (
        phone VARCHAR(20) NOT NULL PRIMARY KEY,
        public_key VARCHAR(200) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)`),
      db().query(`CREATE TABLE IF NOT EXISTS chat_groups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        creator VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)`),
      db().query(`CREATE TABLE IF NOT EXISTS group_members (
        group_id INT NOT NULL,
        phone VARCHAR(20) NOT NULL,
        PRIMARY KEY (group_id, phone),
        INDEX idx_gm_phone (phone))`),
      db().query(`CREATE TABLE IF NOT EXISTS group_messages (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        group_id INT NOT NULL,
        sender VARCHAR(20) NOT NULL,
        body MEDIUMTEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_g (group_id, id))`),
      db().query(`CREATE TABLE IF NOT EXISTS media (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        owner VARCHAR(20) NOT NULL,
        peer VARCHAR(40) NOT NULL,
        size INT NOT NULL,
        data LONGBLOB NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_media_peer (peer))`),
      db().query(`CREATE TABLE IF NOT EXISTS cloud_media (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        owner VARCHAR(20) NOT NULL,
        peer VARCHAR(40) NOT NULL,
        size INT NOT NULL,
        public_id VARCHAR(80) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_cmedia_peer (peer))`),
      db().query(`CREATE TABLE IF NOT EXISTS profiles (
        phone VARCHAR(20) NOT NULL PRIMARY KEY,
        username VARCHAR(30) NULL,
        email VARCHAR(120) NOT NULL DEFAULT '',
        address VARCHAR(120) NOT NULL DEFAULT '',
        bio VARCHAR(800) NOT NULL DEFAULT '',
        birthday DATE NULL,
        pet VARCHAR(40) NOT NULL DEFAULT '',
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_username (username))`)]).then(async () => {
      /* message text has no practical length limit: widen the old VARCHAR(2000) body columns once (skipped when they are already wide) */
      for (const tb of ['messages', 'group_messages', 'channel_posts']) {
        try {
          const [ty] = await db().query("SELECT DATA_TYPE AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = 'body'", [tb]);
          if (ty[0] && String(ty[0].t || '').toLowerCase() === 'varchar') await db().query('ALTER TABLE ' + tb + ' MODIFY COLUMN body MEDIUMTEXT NOT NULL');
        } catch (e) { console.error('Could not widen ' + tb + '.body (run: ALTER TABLE ' + tb + ' MODIFY COLUMN body MEDIUMTEXT NOT NULL):', e && e.message); }
      }
      /* message ticks: delivered_at = receiver's app fetched it, read_at = receiver opened the chat */
      await db().query("ALTER TABLE messages ADD COLUMN read_at TIMESTAMP NULL").catch(() => {});
      await db().query("ALTER TABLE messages ADD COLUMN delivered_at TIMESTAMP NULL")
        .then(() => db().query("UPDATE messages SET delivered_at = created_at, read_at = created_at WHERE read_at IS NULL")).catch(() => {});
      await db().query("ALTER TABLE messages ADD INDEX idx_rd (receiver, delivered_at)").catch(() => {});
      /* message actions in one-to-one chats: edit, delete for everyone, reactions */
      /* client_id: the sending phone's own id for a message, so a retry after a lost answer never stores it twice */
      await db().query("ALTER TABLE messages ADD COLUMN client_id VARCHAR(40) NULL").catch(() => {});
      await db().query("ALTER TABLE messages ADD UNIQUE INDEX uq_client (sender, client_id)").catch(() => {});
      await db().query("ALTER TABLE messages ADD COLUMN edited_at TIMESTAMP NULL").catch(() => {});
      await db().query("ALTER TABLE messages ADD COLUMN deleted_at TIMESTAMP NULL").catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS msg_reacts (
        msg_id BIGINT NOT NULL,
        phone VARCHAR(20) NOT NULL,
        emoji VARCHAR(16) NOT NULL,
        PRIMARY KEY (msg_id, phone)) DEFAULT CHARSET=utf8mb4`).catch((e) => console.error('msg_reacts:', e && e.message));
      /* deleted chats: upto_id = the last message that existed when this person deleted the chat. Anything up to it stays gone for good. */
      await db().query(`CREATE TABLE IF NOT EXISTS chat_deleted (
        owner VARCHAR(20) NOT NULL, peer VARCHAR(20) NOT NULL, upto_id BIGINT NOT NULL DEFAULT 0,
        deleted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (owner, peer))`).catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN photo_url VARCHAR(300) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN links VARCHAR(300) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE profiles MODIFY COLUMN links VARCHAR(700) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN extra TEXT NULL").catch(() => {});
      await db().query("ALTER TABLE chat_groups MODIFY COLUMN name VARCHAR(255) NOT NULL").catch(() => {});
      // group profile (username, description, picture), settings and roles
      await db().query("ALTER TABLE chat_groups ADD COLUMN username VARCHAR(40) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE chat_groups ADD COLUMN description VARCHAR(1300) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE chat_groups ADD COLUMN photo_url VARCHAR(400) NOT NULL DEFAULT ''").catch(() => {});
      await db().query("ALTER TABLE chat_groups ADD COLUMN perms TEXT NULL").catch(() => {});
      await db().query("ALTER TABLE group_members ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'member'").catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS group_requests (
        group_id INT NOT NULL, phone VARCHAR(20) NOT NULL, added_by VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (group_id, phone))`).catch(() => {});
      // channels: one row per channel, one row per subscriber (posts are stored once, never copied per subscriber)
      await db().query(`CREATE TABLE IF NOT EXISTS channels (
        id INT AUTO_INCREMENT PRIMARY KEY, owner VARCHAR(20) NOT NULL, name VARCHAR(120) NOT NULL, description VARCHAR(500) NOT NULL DEFAULT '',
        photo_url VARCHAR(300) NOT NULL DEFAULT '', subscribers INT NOT NULL DEFAULT 1, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_o (owner))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_subs (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (channel_id, phone), INDEX idx_p (phone))`).catch(() => {});
      await db().query("ALTER TABLE channels ADD COLUMN is_private TINYINT NOT NULL DEFAULT 0").catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_posts (
        id BIGINT AUTO_INCREMENT PRIMARY KEY, channel_id INT NOT NULL, body MEDIUMTEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_c (channel_id, id))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_reacts (
        post_id BIGINT NOT NULL, phone VARCHAR(20) NOT NULL, emoji VARCHAR(16) NOT NULL, PRIMARY KEY (post_id, phone), INDEX idx_post (post_id))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_mutes (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, PRIMARY KEY (channel_id, phone))`).catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN pinned_post BIGINT NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN ann_title VARCHAR(120) NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN ann_body VARCHAR(1000) NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN ann_at BIGINT NULL').catch(() => {});
      await db().query('ALTER TABLE channel_posts ADD COLUMN edited TINYINT NOT NULL DEFAULT 0').catch(() => {});
      await db().query('ALTER TABLE channel_posts ADD COLUMN author VARCHAR(20) NULL').catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_votes (
        post_id BIGINT NOT NULL, phone VARCHAR(20) NOT NULL, opt TINYINT NOT NULL, PRIMARY KEY (post_id, phone), INDEX idx_vp (post_id))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_admins (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (channel_id, phone), INDEX idx_ap (phone))`).catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN no_fwd TINYINT NOT NULL DEFAULT 0').catch(() => {});
      /* notification settings: a mute may end on its own (until_at NULL = until you turn it back on); previews can be hidden per person; admins keep one draft per channel */
      await db().query('ALTER TABLE channel_mutes ADD COLUMN until_at BIGINT NULL').catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_prefs (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, no_preview TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (channel_id, phone))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_drafts (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, body VARCHAR(2000) NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (channel_id, phone))`).catch(() => {});
      // one row per person who has seen a post (the owner's own views are not counted)
      await db().query(`CREATE TABLE IF NOT EXISTS channel_views (
        post_id BIGINT NOT NULL, phone VARCHAR(20) NOT NULL, PRIMARY KEY (post_id, phone), INDEX idx_vpost (post_id))`).catch(() => {});
      /* Patch 8: roles and permissions. perms is a bitmask (see CP). Admins that existed before this patch get 63 = exactly what they could do before. */
      await db().query('ALTER TABLE channel_admins ADD COLUMN perms INT NOT NULL DEFAULT 63').catch(() => {});
      await db().query('ALTER TABLE channel_admins ADD COLUMN added_by VARCHAR(20) NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN reacts_off TINYINT NOT NULL DEFAULT 0').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN react_set VARCHAR(200) NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN invite_epoch INT NOT NULL DEFAULT 0').catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_invites (
        id INT AUTO_INCREMENT PRIMARY KEY, channel_id INT NOT NULL, token VARCHAR(24) NOT NULL, label VARCHAR(40) NOT NULL DEFAULT '', created_by VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, expires_at BIGINT NULL, max_uses INT NULL, uses INT NOT NULL DEFAULT 0, revoked TINYINT NOT NULL DEFAULT 0,
        UNIQUE KEY uq_token (token), INDEX idx_ic (channel_id))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_bans (
        channel_id INT NOT NULL, phone VARCHAR(20) NOT NULL, banned_by VARCHAR(20) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (channel_id, phone))`).catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS channel_sched (
        id BIGINT AUTO_INCREMENT PRIMARY KEY, channel_id INT NOT NULL, author VARCHAR(20) NOT NULL, body VARCHAR(2000) NOT NULL, silent TINYINT NOT NULL DEFAULT 0,
        send_at DATETIME NOT NULL, done TINYINT NOT NULL DEFAULT 0, err VARCHAR(120) NOT NULL DEFAULT '', INDEX idx_due (done, send_at), INDEX idx_ch (channel_id, done))`).catch(() => {});
      /* Patch 3: linked discussion groups. A channel links to ONE group. Every channel post gets one "reference" row in that group (root_post) and its comments are
         group messages with tp = the post id; rp = the message being answered (nested replies). Group membership stays the only way into the discussion. */
      await db().query('ALTER TABLE channels ADD COLUMN linked_group INT NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD COLUMN slug VARCHAR(13) NULL').catch(() => {});
      await db().query('ALTER TABLE channels ADD UNIQUE INDEX uq_chslug (slug)').catch(() => {});
      await db().query('ALTER TABLE channel_posts ADD COLUMN no_disc TINYINT NOT NULL DEFAULT 0').catch(() => {});
      await db().query('ALTER TABLE group_messages ADD COLUMN tp BIGINT NULL').catch(() => {});
      await db().query('ALTER TABLE group_messages ADD COLUMN rp BIGINT NULL').catch(() => {});
      await db().query('ALTER TABLE group_messages ADD COLUMN root_post BIGINT NULL').catch(() => {});
      await db().query('ALTER TABLE group_messages ADD UNIQUE INDEX uq_root (group_id, root_post)').catch(() => {});
      await db().query('ALTER TABLE group_messages ADD INDEX idx_tp (group_id, tp, id)').catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS group_msg_reacts (
        msg_id BIGINT NOT NULL, phone VARCHAR(20) NOT NULL, emoji VARCHAR(32) NOT NULL, PRIMARY KEY (msg_id, phone), INDEX idx_gmr (msg_id))`).catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN privacy VARCHAR(1500) NOT NULL DEFAULT ''").catch(() => {});
      /* online / last seen: last_active = last time their app told us it was open, is_online = 0 once they close it */
      await db().query("ALTER TABLE profiles ADD COLUMN last_active TIMESTAMP NULL").catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN is_online TINYINT NOT NULL DEFAULT 0").catch(() => {});
      await db().query("ALTER TABLE profiles ADD COLUMN session_prev TIMESTAMP NULL").catch(() => {});
      await db().query(`CREATE TABLE IF NOT EXISTS phone_otps (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        owner VARCHAR(20) NOT NULL,
        new_phone VARCHAR(20) NOT NULL,
        code_hash CHAR(64) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        tries INT NOT NULL DEFAULT 0,
        used TINYINT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_po (owner, created_at))`);
      await db().query(`CREATE TABLE IF NOT EXISTS two_step (
        phone VARCHAR(20) NOT NULL PRIMARY KEY,
        salt VARCHAR(32) NOT NULL,
        hash VARCHAR(128) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
      /* status updates: disappear after 24 hours */
      await db().query(`CREATE TABLE IF NOT EXISTS statuses (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        owner VARCHAR(20) NOT NULL,
        type VARCHAR(10) NOT NULL DEFAULT 'text',
        text VARCHAR(800) NOT NULL DEFAULT '',
        bg VARCHAR(7) NOT NULL DEFAULT '#128c7e',
        url VARCHAR(300) NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_st_owner (owner, id),
        INDEX idx_st_exp (expires_at))`).catch((e) => console.error(e));
      await db().query(`CREATE TABLE IF NOT EXISTS status_views (
        status_id BIGINT NOT NULL, viewer VARCHAR(20) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (status_id, viewer), INDEX idx_sv_viewer (viewer))`).catch((e) => console.error(e));
      await db().query(`CREATE TABLE IF NOT EXISTS status_likes (
        status_id BIGINT NOT NULL, viewer VARCHAR(20) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (status_id, viewer))`).catch((e) => console.error(e));
    });
  }
  return ready;
}

module.exports = { ready, ensureTable };
