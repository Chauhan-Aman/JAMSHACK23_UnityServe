import React, { useEffect, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from './Icons';

const CustomSelect = ({
    id,
    ariaLabel,
    value,
    onChange,
    options = [],
    placeholder = 'Select',
    disabled = false
}) => {
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);

    const selectedOption = options.find((opt) => opt.value === value);

    useEffect(() => {
        if (!open) return;
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
    }, [open, options, value]);

    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open]);

    const handleSelect = (nextValue) => {
        onChange(nextValue);
        setOpen(false);
        if (triggerRef.current) {
            triggerRef.current.focus();
        }
    };

    const handleKeyDown = (e) => {
        if (disabled) return;
        if (e.key === 'Escape') {
            setOpen(false);
            return;
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!open) {
                setOpen(true);
            } else if (options.length > 0) {
                setHighlightedIndex((prev) => (prev + 1) % options.length);
            }
            return;
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) {
                setOpen(true);
            } else if (options.length > 0) {
                setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
            }
            return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && open && highlightedIndex >= 0 && options[highlightedIndex]) {
            e.preventDefault();
            handleSelect(options[highlightedIndex].value);
        }
    };

    return (
        <div className="us-custom-select" ref={containerRef} onKeyDown={handleKeyDown}>
            <button
                ref={triggerRef}
                type="button"
                id={id}
                className={`us-select-trigger ${open ? 'is-open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel}
                disabled={disabled}
                onClick={() => setOpen((prev) => !prev)}
            >
                <span className={`text-truncate ${selectedOption ? 'text-white' : 'text-secondary'}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <span className={`us-select-chevron ${open ? 'is-open' : ''}`}>
                    <ChevronDownIcon size={16} />
                </span>
            </button>

            {open && (
                <ul className="us-select-menu" role="listbox" aria-label={ariaLabel}>
                    {options.map((option, index) => {
                        const isSelected = option.value === value;
                        const isHighlighted = index === highlightedIndex;
                        return (
                            <li key={option.value} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    className={`us-select-option ${isSelected ? 'is-selected' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                                    onMouseEnter={() => setHighlightedIndex(index)}
                                    onClick={() => handleSelect(option.value)}
                                >
                                    <span className="text-truncate">{option.label}</span>
                                    {isSelected && (
                                        <span style={{ color: 'var(--us-brand)' }}>
                                            <CheckIcon size={14} />
                                        </span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default CustomSelect;

