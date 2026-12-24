import { useEffect, useState } from 'react';
import App, { sharedTreeFromHash, type FamilyTreeState } from './App.tsx';
import { Library, loadLibrary, loadTree, newId, removeTree, treeFile, write } from './storage';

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
      await open({ trees: [...from.trees, { id, name }], activeId: id });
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

  const rename = () => {
    const name = window.prompt('Tree name', current.name)?.trim();
    if (!name) return;
    const next = { ...lib, trees: lib.trees.map((t) => (t.id === current.id ? { ...t, name } : t)) };
    setLib(next);
    write('trees.json', next).catch(fail);
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${current.name}"? This cannot be undone.`)) return;
    const rest = lib.trees.filter((t) => t.id !== current.id);
    if (rest.length) await open({ trees: rest, activeId: rest[0].id });
    else await add({ trees: [], activeId: '' }, 'My Family');
    await removeTree(current.id);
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
              <button key={t.id} className={`${row} ${t.id === current.id ? 'bg-amber-50 font-semibold' : ''}`} onClick={() => open({ ...lib, activeId: t.id })}>
                {t.name}
              </button>
            ))}
            <div className="mt-2 border-t border-stone-200 pt-2">
              <button className={row} onClick={() => add(lib, window.prompt('Name the new tree')?.trim() || `Tree ${lib.trees.length + 1}`)}>+ New tree</button>
              <button className={row} onClick={rename}>Rename current tree</button>
              <button className={`${row} text-rose-700`} onClick={remove}>Delete current tree</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
