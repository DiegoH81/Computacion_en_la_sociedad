import { describe, expect, it } from 'vitest';
import { shortTitle } from '../../src/lib/ministerTitles';
import { celebrantName } from '../../src/lib/printFields';

describe('cargo del ministro', () => {
  it('abrevia los cargos conocidos y deja los demás como se escribieron', () => {
    expect(shortTitle('Presbítero')).toBe('Pbro.');
    expect(shortTitle('PRESBITERO')).toBe('Pbro.');
    expect(shortTitle('Pbro')).toBe('Pbro.');
    expect(shortTitle('Diácono')).toBe('Diác.');
    expect(shortTitle('Monseñor')).toBe('Mons.');
    expect(shortTitle('HNO')).toBe('HNO');
    expect(shortTitle(null)).toBe('');
  });

  it('pone el cargo abreviado delante del nombre del celebrante', () => {
    const ministro = { titulo: 'Presbítero', nombre: 'Manuel', apellido_paterno: 'Torres', apellido_materno: 'Rios' };
    expect(celebrantName(ministro)).toBe('Pbro. Manuel Torres Rios');
    expect(celebrantName({ ...ministro, titulo: null })).toBe('Manuel Torres Rios');
  });
});
