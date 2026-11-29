import { useEffect, useId, useState } from 'react';
import type { OwnAccount } from '../../../shared/models';
import { loadOwnAccount, updateOwnAccount } from '../../controllers/UserController';
import { Field } from '../ui/Field';
import { FormDialog } from '../ui/FormDialog';
import { FORM_CONTROL_CLASS } from '../ui/FormInput';
import { FormPanel } from '../ui/FormPanel';
import { PasswordInput } from '../ui/PasswordInput';

interface MyAccountModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const EMPTY_ACCOUNT: OwnAccount = { username: '', nombre: '', apellido_paterno: '', apellido_materno: '' };

export function MyAccountModal({ onClose, onSaved }: MyAccountModalProps) {
  const [account, setAccount] = useState<OwnAccount>(EMPTY_ACCOUNT);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const update = (changes: Partial<OwnAccount>) => setAccount((prev) => ({ ...prev, ...changes }));

  useEffect(() => {
    let cancelled = false;
    loadOwnAccount().then((result) => {
      if (cancelled) return;
      if (result.account) setAccount(result.account);
      else setErrorMessage(result.errorMessage ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave() {
    setIsLoading(true);
    setErrorMessage(null);
    const { nombre, apellido_paterno, apellido_materno } = account;
    const changes = { nombre, apellido_paterno, apellido_materno, password_actual: currentPassword, password };
    const result = await updateOwnAccount(changes, confirmPassword);
    setIsLoading(false);
    if (result.success) onSaved();
    else setErrorMessage(result.errorMessage ?? null);
  }

  return (
    <FormDialog title="Mi cuenta" onSave={handleSave} onCancel={onClose} isLoading={isLoading} errorMessage={errorMessage} size="medium">
      <div className="grid grid-cols-2 gap-4">
        <FormPanel title="Datos personales">
          <p className="text-xs font-bold text-slate-800">Nombre de usuario: {account.username}</p>
          <Field variant="panel" label="Nombre" value={account.nombre} onChange={(v) => update({ nombre: v })} />
          <Field variant="panel" label="Apellido paterno" value={account.apellido_paterno} onChange={(v) => update({ apellido_paterno: v })} />
          <Field variant="panel" label="Apellido materno" value={account.apellido_materno} onChange={(v) => update({ apellido_materno: v })} />
        </FormPanel>

        <FormPanel title="Contraseña">
          <PasswordField label="Contraseña actual" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
          <PasswordField label="Contraseña nueva (opcional)" value={password} onChange={setPassword} autoComplete="new-password" />
          <PasswordField label="Repetir contraseña nueva" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" />
          <p className="text-xs text-slate-600">La contraseña lleva al menos 6 caracteres, sin espacios. Si la deja vacía, se conserva la actual.</p>
        </FormPanel>
      </div>
    </FormDialog>
  );
}

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}

function PasswordField({ label, value, onChange, autoComplete }: PasswordFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-slate-800">
        {label}
      </label>
      <PasswordInput
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputClassName={`w-full px-3 py-1.5 ${FORM_CONTROL_CLASS}`}
      />
    </div>
  );
}
