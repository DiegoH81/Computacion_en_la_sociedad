import { useEffect, useId, useRef, useState } from 'react';
import { FormInput } from './FormInput';

interface SuggestionFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}

/**
 * Un campo de los bloques de formulario que ofrece unas opciones mientras está vacío. Se puede
 * elegir una o escribir otra cosa; con algo escrito ya no se ofrece nada.
 * (La lista propia del navegador, <datalist>, no permite cambiar su tamaño.)
 */
export function SuggestionField({ label, value, onChange, options }: SuggestionFieldProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const showOptions = isOpen && value === '';

  // Un clic fuera del campo cierra la lista.
  useEffect(() => {
    if (!showOptions) return;
    function handleOutside(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showOptions]);

  function choose(option: string) {
    onChange(option);
    setIsOpen(false);
  }

  return (
    // También se cierra cuando el foco sale del campo y de la lista (con la tecla Tab).
    <div
      ref={boxRef}
      className="relative self-start"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsOpen(false);
      }}
    >
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-slate-800">
        {label}
      </label>
      <FormInput
        id={id}
        value={value}
        autoComplete="off"
        placeholder="Elegir o escribir..."
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onChange={(event) => onChange(event.target.value)}
      />

      {showOptions && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-slate-300 bg-white shadow-lg">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              // Sin esto, el clic le quita el foco al campo antes de elegir.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              className="block w-full px-3 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100 focus:bg-slate-100"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
