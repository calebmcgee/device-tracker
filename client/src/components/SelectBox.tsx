type SelectBoxProps = {
    label: string;
    value: string;
    options: string[];
    emptyLabel?: string;
    onChange: (value: string) => void;
};

export default function SelectBox({ label, value, options, emptyLabel, onChange }: SelectBoxProps) {
    return (
        <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
            {emptyLabel && <option value="">{emptyLabel}</option>}
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}
