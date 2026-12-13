import { won } from '../lib/format.js';
import s from '../styles/ui.module.css';

/**
 * 상품이 허용하는 옵션을 체크박스로 보여준다. 선택 순서가 곧 Decorator로 감싸는 순서다.
 * @param options  [{code, label, price}]
 * @param selected ['giftWrap', ...]
 */
export default function OptionSelector({ options, selected, onChange, engravingText, onEngravingChange }) {
  const toggle = (code) => onChange(selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]);

  if (!options.length) return <p className={s.muted}>선택할 수 있는 옵션이 없습니다.</p>;

  return (
    <div className={s.stack}>
      {options.map((option) => (
        <div key={option.code} className={s.stack} style={{ gap: 6 }}>
          <label className={s.optionRow}>
            <input type="checkbox" checked={selected.includes(option.code)} onChange={() => toggle(option.code)} />
            <span className={s.grow}>{option.label}</span>
            <span className={s.strong}>+{won(option.price)}</span>
          </label>
          {option.code === 'engraving' && selected.includes('engraving') && (
            <input
              className={s.input}
              maxLength={20}
              placeholder="각인 문구 (최대 20자)"
              value={engravingText}
              onChange={(e) => onEngravingChange(e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
