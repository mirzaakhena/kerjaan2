// Which projects this browser has archived: the home page splits the boards
// into an Active and an Archived tab, and the project picker lists the active
// ones only. Kept in the browser (localStorage), never on a board: the viewer
// only reads. Pure apart from the storage calls, so the tests run it in Node.
(function (root) {
  const KEY = 'k2.archived-projects';
  // Nothing remembered yet, or something unreadable, means nothing archived.
  function read(stored) {
    try {
      const list = JSON.parse(stored);
      if (Array.isArray(list)) return new Set(list.filter((n) => typeof n === 'string'));
    } catch {
      // fall through to the default
    }
    return new Set();
  }
  // Storage can be missing or refuse (a private window): nothing is archived
  // then, and archiving lasts for this page only.
  function load(storage) {
    try { return read(storage.getItem(KEY)); } catch { return new Set(); }
  }
  function save(storage, archived) {
    try { storage.setItem(KEY, JSON.stringify([...archived].sort())); return true; } catch { return false; }
  }
  const split = (projects, archived) => ({
    active: projects.filter((p) => !archived.has(p.name)),
    archived: projects.filter((p) => archived.has(p.name)),
  });
  // The home page's tab is in the address: ?tab=archived, or nothing for Active.
  const tabOf = (search) => (new URLSearchParams(search).get('tab') === 'archived' ? 'archived' : 'active');
  const urlOf = (tab) => (tab === 'archived' ? '/?tab=archived' : '/');
  // The picker: the active boards only, even when the one open is archived.
  const pickable = (projects, archived) => projects.filter((p) => !archived.has(p.name));
  // It shows when it leads somewhere: an active board other than the open one.
  const picker = (projects, archived, current) => pickable(projects, archived).some((p) => p.name !== current);
  root.K2Archive = { KEY, read, load, save, split, tabOf, urlOf, pickable, picker };
})(window);
