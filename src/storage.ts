import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { isNative } from './native';

export interface TreeMeta { id: string; name: string }
export interface Library { trees: TreeMeta[]; activeId: string }

const PREFIX = 'vanshly_';
const LEGACY_KEY = 'kinfolk_family_tree_v1';
export const newId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Returns null only when the file does not exist. A failed read throws.
async function read(name: string): Promise<string | null> {
  if (!isNative) return localStorage.getItem(PREFIX + name);
  const { files } = await Filesystem.readdir({ path: '', directory: Directory.Data });
  if (!files.some((f) => f.name === name)) return null;
  const { data } = await Filesystem.readFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8 });
  return data as string;
}

let queue: Promise<unknown> = Promise.resolve();
// Writes run one at a time, in order
export function write(name: string, value: unknown): Promise<unknown> {
  const data = JSON.stringify(value);
  const next = queue.catch(() => {}).then(async () => {
    if (!isNative) localStorage.setItem(PREFIX + name, data);
    else await Filesystem.writeFile({ path: name, data, directory: Directory.Data, encoding: Encoding.UTF8 });
  });
  queue = next;
  return next;
}

export const treeFile = (id: string) => `tree-${id}.json`;

export async function loadTree<T>(id: string): Promise<T> {
  await queue.catch(() => {});
  const raw = await read(treeFile(id));
  return (raw ? JSON.parse(raw) : { people: [], relationships: [] }) as T;
}

export async function loadLibrary(): Promise<Library> {
  const raw = await read('trees.json');
  if (raw) return JSON.parse(raw);
  // First launch: move the existing single tree into the library (old copy is kept)
  const id = newId();
  const old = localStorage.getItem(LEGACY_KEY);
  if (old) await write(treeFile(id), JSON.parse(old));
  const lib = { trees: [{ id, name: 'My Family' }], activeId: id };
  await write('trees.json', lib);
  return lib;
}

export async function removeTree(id: string): Promise<void> {
  if (!isNative) localStorage.removeItem(PREFIX + treeFile(id));
  else await Filesystem.deleteFile({ path: treeFile(id), directory: Directory.Data }).catch(() => {});
}
