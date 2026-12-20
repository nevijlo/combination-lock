import { Delete, Eraser } from 'lucide-react';

type TouchKeyboardProps = {
  onCharacter: (character: string) => void;
  onBackspace: () => void;
  onClear: () => void;
};

const DIGIT_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function TouchKeyboard({ onCharacter, onBackspace, onClear }: TouchKeyboardProps) {
  const digitButton = (digit: string) => (
    <button
      className="key-button"
      type="button"
      key={digit}
      onClick={() => onCharacter(digit)}
      aria-label={`Ввести ${digit}`}
    >
      {digit}
    </button>
  );

  return (
    <div className="touch-keyboard" aria-label="Цифровая экранная клавиатура">
      <div className="keyboard-heading">
        <span>Цифровая клавиатура</span>
        <span className="keyboard-note">8 цифр</span>
      </div>

      {DIGIT_ROWS.map((row, index) => (
        <div className="numeric-row" key={index}>
          {row.map(digitButton)}
        </div>
      ))}

      <div className="numeric-row">
        <button type="button" className="edit-button" onClick={onClear}>
          <Eraser size={23} aria-hidden="true" />
          <span>Очистить</span>
        </button>
        {digitButton('0')}
        <button type="button" className="edit-button" onClick={onBackspace} aria-label="Стереть цифру">
          <Delete size={25} aria-hidden="true" />
          <span>Стереть</span>
        </button>
      </div>
    </div>
  );
}
