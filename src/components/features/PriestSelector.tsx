import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Minister } from '../../../shared/models';
import { createPriest, ministerName } from '../../controllers/PriestController';
import { celebrantName } from '../../lib/printFields';
import { emptyMinister } from '../../lib/emptyRecords';
import { PriestFormModal } from './PriestFormModal';

interface PriestSelectorProps {
  value: number | null;
  onSelect: (priestId: number | null) => void;
  /** Busca y devuelve lo encontrado, o null si no se pudo buscar. */
  onSearch: (query: string) => Promise<Minister[] | null>;
  options: Minister[];
  isLoading: boolean;
}

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// El que más se parece a lo escrito: el que tiene más palabras del nombre que empiezan como las
// escritas. Si ninguno destaca, el primero de la lista.
function bestMatch(written: string, found: Minister[]): Minister | undefined {
  const writtenWords = plain(written).split(/\s+/).filter(Boolean);
  const score = (minister: Minister) => {
    const words = plain(ministerName(minister)).split(/\s+/);
    return writtenWords.filter((writtenWord) => words.some((word) => word.startsWith(writtenWord))).length;
  };

  let best = found[0];
  for (const minister of found) {
    if (score(minister) > score(best)) best = minister;
  }
  return best;
}

export function PriestSelector({
  value,
  onSelect,
  onSearch,
  options,
  isLoading,
}: PriestSelectorProps) {
  // Lo escrito desde que se abrió la lista; null si no se escribió nada.
  const [typed, setTyped] = useState<string | null>(null);
  const [picked, setPicked] = useState<Minister | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const lastSearch = useRef<Promise<Minister[] | null> | null>(null);
  // La búsqueda termina después: hay que avisar al formulario como está en ese momento.
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  // El elegido puede no estar entre los resultados de una búsqueda nueva: se recuerda aparte.
  const selected = options.find((option) => option.id === value) ?? (picked && picked.id === value ? picked : undefined);

  let text = typed ?? '';
  if (typed === null && selected) text = isOpen ? ministerName(selected) : celebrantName(selected);

  function open() {
    if (isOpen) return;
    if (selected) setPicked(selected);
    setIsOpen(true);
    lastSearch.current = onSearch(selected ? ministerName(selected) : '');
  }

  function close() {
    setIsOpen(false);
    setTyped(null);
  }

  function choose(minister: Minister | undefined) {
    setPicked(minister ?? null);
    onSelectRef.current(minister?.id ?? null);
  }

  // Al salir del selector: si se escribió algo, queda elegido el que más se parece. Si no se
  // encontró ninguno (o se borró el campo) queda sin celebrante. Sin escribir, no cambia nada.
  async function leave() {
    if (!isOpen) return;
    const written = typed?.trim();
    const search = lastSearch.current;
    close();

    if (written === undefined) return;
    if (written === '') {
      choose(undefined);
      return;
    }

    const found = await search;
    if (found) choose(bestMatch(written, found));
  }

  // Un clic fuera del selector cierra la lista.
  useEffect(() => {
    if (!isOpen || isCreating) return;
    function handleOutside(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) void leave();
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  });

  function handleQueryChange(newQuery: string) {
    setTyped(newQuery);
    setIsOpen(true);
    lastSearch.current = onSearch(newQuery);
  }

  function handleSelect(option: Minister) {
    choose(option);
    close();
  }

  async function handleCreate(values: Minister) {
    setIsSaving(true);
    setCreateError(null);
    const result = await createPriest(values);
    setIsSaving(false);

    if (result.id === undefined) {
      setCreateError(result.errorMessage ?? 'Error al crear el ministro.');
      return;
    }

    choose({
      ...values,
      id: result.id,
      nombre: values.nombre.trim(),
      apellido_paterno: values.apellido_paterno.trim(),
      apellido_materno: values.apellido_materno.trim(),
    });
    close();
    setIsCreating(false);
  }

  return (
    <div
      ref={boxRef}
      className="relative"
      // Salir con la tecla Tab. El clic afuera se atiende arriba.
      onBlur={(e) => {
        if (!isCreating && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) void leave();
      }}
    >
      <input
        type="text"
        aria-label="Celebrante"
        value={text}
        onChange={(e) => handleQueryChange(e.target.value)}
        onFocus={open}
        onClick={open}
        onKeyDown={(e) => {
          // Escape cierra sin cambiar el celebrante.
          if (e.key === 'Escape') close();
        }}
        placeholder="Seleccionar celebrante..."
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-600"
      />

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg">
          <div className="max-h-48 overflow-y-auto">
            {isLoading && <p className="px-3 py-2 text-sm text-slate-500">Buscando...</p>}

            {!isLoading && options.length === 0 && (
              <p className="px-3 py-2 text-sm text-slate-500">Sin resultados.</p>
            )}

            {!isLoading &&
              options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className="flex w-full items-start px-3 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <span className="font-medium text-slate-800">{celebrantName(option)}</span>
                </button>
              ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setIsCreating(true);
            }}
            className="w-full border-t border-slate-200 px-3 py-2 text-left text-sm font-semibold text-solid-blue hover:bg-slate-50"
          >
            + Crear celebrante
          </button>
        </div>
      )}

      {/* El formulario de ministro se abre en su propia ventana, fuera del de la partida. */}
      {isCreating &&
        createPortal(
          <PriestFormModal
            mode="create"
            initialValues={{ ...emptyMinister(), nombre: typed?.trim() ?? '' }}
            errorMessage={createError}
            onSave={handleCreate}
            onCancel={() => setIsCreating(false)}
            isLoading={isSaving}
          />,
          document.body,
        )}
    </div>
  );
}
