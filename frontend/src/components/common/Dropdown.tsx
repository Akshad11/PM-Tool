import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface DropdownItem<T = string> {
  value: T;
  label: string;
  sublabel?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface DropdownProps<T = string> {
  trigger?: ReactNode;
  label?: string;
  items: DropdownItem<T>[];
  value?: T;
  onChange: (value: T) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  align?: 'left' | 'right';
  className?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function Dropdown<T = string>({
  trigger,
  label,
  items,
  value,
  onChange,
  searchable = false,
  searchPlaceholder = 'Search...',
  align = 'left',
  className = '',
  disabled = false,
  placeholder = 'Select option',
}: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedItem = items.find((item) => item.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      if (searchable && searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, searchable]);

  const filteredItems = searchable
    ? items.filter((item) =>
        item.label.toLowerCase().includes(search.toLowerCase()) ||
        item.sublabel?.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {label && <div className="text-xs font-medium text-zinc-700 mb-1">{label}</div>}

      {trigger ? (
        <div onClick={() => !disabled && setIsOpen(!isOpen)}>{trigger}</div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className="h-8 px-2.5 bg-white border border-zinc-200 hover:border-zinc-300 rounded-[5px] text-xs text-zinc-800 flex items-center justify-between gap-2 shadow-2xs focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-1 disabled:bg-zinc-50 disabled:text-zinc-400 min-w-[120px]"
        >
          <span className="truncate flex items-center gap-1.5">
            {selectedItem ? (
              <>
                {selectedItem.icon}
                <span>{selectedItem.label}</span>
              </>
            ) : (
              <span className="text-zinc-400">{placeholder}</span>
            )}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        </button>
      )}

      {isOpen && (
        <div
          className={`absolute z-50 mt-1 w-56 rounded-[6px] bg-white border border-zinc-200 shadow-lg py-1 text-xs focus:outline-none animate-in fade-in zoom-in-95 duration-100 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {searchable && (
            <div className="px-2 py-1.5 border-b border-zinc-100">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-7 pl-7 pr-2 text-xs bg-zinc-50 border border-zinc-200 rounded focus:outline-none focus:border-zinc-400 focus:bg-white"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto py-1">
            {filteredItems.length === 0 ? (
              <div className="px-3 py-2 text-zinc-400 text-center text-xs">No options found</div>
            ) : (
              filteredItems.map((item, idx) => {
                const isSelected = item.value === value;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => {
                      onChange(item.value);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full text-left px-2.5 py-1.5 flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-zinc-100/90 text-zinc-900 font-medium'
                        : 'text-zinc-700 hover:bg-zinc-50'
                    } ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.icon}
                      <div>
                        <div className="truncate">{item.label}</div>
                        {item.sublabel && (
                          <div className="text-[10px] text-zinc-400 truncate">{item.sublabel}</div>
                        )}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-zinc-700 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
