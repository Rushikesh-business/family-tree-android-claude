import { useEffect, useState } from 'react';
import App, { sharedTreeFromHash, type FamilyTreeState } from './App.tsx';
import { Library, loadLibrary, loadTree, newId, removeTree, treeFile, write } from './storage';
import { Pencil, Trash2 } from 'lucide-react';

const isTaken = (trees: { id: string; name: string }[], name: string, ignoreId?: string) =>
  trees.some((t) => t.id !== ignoreId && t.name.trim().toLowerCase() === name.trim().toLowerCase());

// Adds (2), (3)... for names the app creates itself
const uniqueName = (trees: { id: string; name: string }[], base: string) => {
  let name = base;
  for (let i = 2; isTaken(trees, name); i++) name = `${base} (${i})`;
  return name;
};

export default function Trees() {
  const [lib, setLib] = useState<Library | null>(null);
  const [tree, setTree] = useState<{ id: string; state: FamilyTreeState } | null>(null);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState('');

  const fail = () => setError('Could not read or save. Export a backup and check your free space.');

  const open = async (next: Library) => {
    try {
      const state = await loadTree<FamilyTreeState>(next.activeId);
      await write('trees.json', next);
      setLib(next);
      setTree({ id: next.activeId, state });
      setMenu(false);
    } catch {
      fail();
    }
  };

  const add = async (from: Library, name: string, state: FamilyTreeState = { people: [], relationships: [] }) => {
    const id = newId();
    try {
      await write(treeFile(id), state);
      await open({ trees: [...from.trees, { id, name: uniqueName(from.trees, name) }], activeId: id });
    } catch {
      fail();
    }
  };

  useEffect(() => {
    loadLibrary()
      .then((l) => {
        const shared = sharedTreeFromHash();
        if (!shared) return open(l);
        history.replaceState(null, '', location.pathname);
        return add(l, 'Shared tree', shared);
      })
      .catch(fail);
  }, []);

  if (!lib || !tree) return <p className="p-6 text-sm text-stone-600">{error || 'Loading…'}</p>;
  const current = lib.trees.find((t) => t.id === tree.id)!;

const rename = (target: { id: string; name: string }) => {
  const name = window.prompt('Tree name', target.name)?.trim();
  if (!name) return;
  if (isTaken(lib.trees, name, target.id)) {
  window.alert('A tree with this name already exists.');
  return;
}
  const next = { ...lib, trees: lib.trees.map((t) => (t.id === target.id ? { ...t, name } : t)) };
  setLib(next);
  write('trees.json', next).catch(fail);
};

const createTree = () => {
  const input = window.prompt('Name the new tree');
  if (input === null) return; // Cancel pressed
  const name = input.trim();
  if (name && isTaken(lib.trees, name)) {
    window.alert('A tree with this name already exists.');
    return;
  }
  add(lib, name || uniqueName(lib.trees, `Tree ${lib.trees.length + 1}`));
};

const remove = async (target: { id: string; name: string }) => {
  if (!window.confirm(`Delete "${target.name}"? This cannot be undone.`)) return;
  const rest = lib.trees.filter((t) => t.id !== target.id);
  try {
    if (target.id !== current.id) {
      const next = { ...lib, trees: rest };
      await write('trees.json', next);
      setLib(next);
    } else if (rest.length) {
      await open({ trees: rest, activeId: rest[0].id });
    } else {
      await add({ trees: [], activeId: '' }, 'My Family');
    }
    await removeTree(target.id);
  } catch {
    fail();
  }
};

  const row = 'block w-full text-left px-4 py-3 rounded-xl text-sm hover:bg-stone-100';

  return (
    <>
      <App
        key={tree.id}
        initialState={tree.state}
        treeName={current.name}
        onOpenTrees={() => setMenu(true)}
        onSave={(s) => { write(treeFile(tree.id), s).then(() => setError(''), fail); }}
        onImport={(s) => add(lib, `Imported tree ${lib.trees.length + 1}`, s)}
      />
      {error && <p className="fixed bottom-0 inset-x-0 z-50 bg-rose-700 text-white text-sm p-3">{error}</p>}
      {menu && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-900/40" onClick={() => setMenu(false)}>
          <div className="w-full max-w-sm max-h-[80%] overflow-y-auto rounded-2xl bg-white p-3" onClick={(e) => e.stopPropagation()}>
            <h2 className="px-4 py-2 font-semibold">My Trees</h2>
{lib.trees.map((t) => (
  <div key={t.id} className={`flex items-center rounded-xl ${t.id === current.id ? 'bg-amber-50 font-semibold' : ''}`}>
    <button className={`${row} flex-1 min-w-0 truncate`} onClick={() => open({ ...lib, activeId: t.id })}>
      {t.name}
    </button>
    <button className="p-3 text-stone-500" aria-label={`Rename ${t.name}`} onClick={() => rename(t)}>
      <Pencil className="w-4 h-4" />
    </button>
    <button className="p-3 text-rose-700" aria-label={`Delete ${t.name}`} onClick={() => remove(t)}>
      <Trash2 className="w-4 h-4" />
    </button>
  </div>
))}
<div className="mt-2 border-t border-stone-200 pt-2">
  <button className={row} onClick={createTree}>+ New tree</button>
</div>
          </div>
        </div>
      )}
    </>
  );
}
