import React, { useState, useMemo, ReactNode } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from './Button';

export interface ColumnDef<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  priority?: number; // lower number = higher priority on small screens
}

interface DataTableProps<T extends { id: string | number }> {
  columns: ColumnDef<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchableKey?: (row: T) => string;
  selectable?: boolean;
  bulkActions?: (selectedIds: (string | number)[], clearSelection: () => void) => ReactNode;
  rowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  filterComponent?: ReactNode;
}

export function DataTable<T extends { id: string | number }>({
  columns,
  data,
  searchPlaceholder = 'Filter rows...',
  searchableKey,
  selectable = false,
  bulkActions,
  rowActions,
  onRowClick,
  pageSize = 10,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your filters or search keywords.',
  filterComponent,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const [showColPicker, setShowColPicker] = useState(false);

  // Search
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();
    return data.filter((row) => {
      if (searchableKey) {
        return searchableKey(row).toLowerCase().includes(term);
      }
      return Object.values(row).some((val) =>
        String(val).toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm, searchableKey]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const valA = (a as Record<string, unknown>)[sortKey];
      const valB = (b as Record<string, unknown>)[sortKey];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      return sortDirection === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortKey, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  // Visible columns
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => !hiddenCols.includes(col.key));
  }, [columns, hiddenCols]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortKey(null);
        setSortDirection('asc');
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedData.map((row) => row.id));
    }
  };

  const toggleSelectRow = (id: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full flex flex-col border border-zinc-200 dark:border-slate-800 rounded-[6px] bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
      {/* Top Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-zinc-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-7 pl-8 pr-2.5 text-xs bg-zinc-50 dark:bg-slate-800/80 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-zinc-400 dark:focus:border-slate-600 text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500"
            />
          </div>
          {filterComponent}
        </div>

        <div className="flex items-center gap-2">
          {/* Column Visibility Picker */}
          <div className="relative">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setShowColPicker(!showColPicker)}
              leftIcon={<SlidersHorizontal className="w-3 h-3 text-zinc-500 dark:text-slate-400" />}
            >
              Columns
            </Button>
            {showColPicker && (
              <div className="absolute right-0 mt-1 z-30 w-44 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-[6px] shadow-lg p-2 text-xs">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                  Toggle Columns
                </div>
                {columns.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 py-1 px-1 hover:bg-zinc-50 dark:hover:bg-slate-700/60 rounded cursor-pointer text-zinc-700 dark:text-slate-200 select-none"
                  >
                    <input
                      type="checkbox"
                      checked={!hiddenCols.includes(col.key)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setHiddenCols((prev) => prev.filter((k) => k !== col.key));
                        } else {
                          setHiddenCols((prev) => [...prev, col.key]);
                        }
                      }}
                      className="rounded border-zinc-300 dark:border-slate-600 dark:bg-slate-700 text-zinc-800 dark:text-blue-500 focus:ring-0 w-3.5 h-3.5"
                    />
                    <span className="truncate">{col.header}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bulk actions bar if items selected */}
      {selectable && selectedIds.length > 0 && bulkActions && (
        <div className="px-3.5 py-1.5 bg-zinc-900 dark:bg-slate-800 text-white text-xs flex items-center justify-between animate-in fade-in duration-100">
          <span className="font-medium">{selectedIds.length} selected</span>
          <div className="flex items-center gap-2">
            {bulkActions(selectedIds, () => setSelectedIds([]))}
            <Button
              variant="ghost"
              size="xs"
              className="text-zinc-300 hover:text-white"
              onClick={() => setSelectedIds([])}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-xs border-collapse min-w-[650px]">
          <thead>
            <tr className="bg-zinc-50/80 dark:bg-slate-800/60 border-b border-zinc-200 dark:border-slate-800 text-zinc-600 dark:text-slate-400 font-medium select-none">
              {selectable && (
                <th className="w-8 px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={
                      paginatedData.length > 0 && selectedIds.length === paginatedData.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-zinc-300 dark:border-slate-600 dark:bg-slate-700 text-zinc-900 dark:text-blue-500 focus:ring-0 w-3.5 h-3.5"
                  />
                </th>
              )}
              {visibleColumns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`px-3.5 py-2 font-medium text-zinc-600 dark:text-slate-400 ${
                      col.sortable ? 'cursor-pointer hover:bg-zinc-100/70 dark:hover:bg-slate-800 hover:text-zinc-900 dark:hover:text-slate-200 transition-colors' : ''
                    } ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === 'right' ? 'justify-end' : ''
                      }`}
                    >
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="text-zinc-400 dark:text-slate-500">
                          {isSorted ? (
                            sortDirection === 'asc' ? (
                              <ChevronUp className="w-3.5 h-3.5 text-zinc-800 dark:text-slate-200" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-zinc-800 dark:text-slate-200" />
                            )
                          ) : (
                            <ChevronsUpDown className="w-3 h-3" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {rowActions && <th className="w-12 px-3 py-2 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-slate-800/60">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}
                  className="px-4 py-8 text-center"
                >
                  <p className="text-xs font-medium text-zinc-800 dark:text-slate-200">{emptyTitle}</p>
                  <p className="text-[11px] text-zinc-400 dark:text-slate-500 mt-0.5">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => {
                const isSelected = selectedIds.includes(row.id);
                return (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`group transition-colors ${
                      isSelected ? 'bg-zinc-50 dark:bg-slate-800/80' : 'hover:bg-zinc-50/70 dark:hover:bg-slate-800/40'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {selectable && (
                      <td className="w-8 px-3 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => toggleSelectRow(row.id, e as unknown as React.MouseEvent)}
                          className="rounded border-zinc-300 dark:border-slate-600 dark:bg-slate-700 text-zinc-900 dark:text-blue-500 focus:ring-0 w-3.5 h-3.5"
                        />
                      </td>
                    )}
                    {visibleColumns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3.5 py-2.5 text-zinc-800 dark:text-slate-200 whitespace-nowrap ${
                          col.align === 'right'
                            ? 'text-right'
                            : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                        }`}
                      >
                        {col.render
                          ? col.render(row, (currentPage - 1) * pageSize + idx)
                          : String((row as Record<string, unknown>)[col.key] ?? '')}
                      </td>
                    ))}
                    {rowActions && (
                      <td
                        className="w-12 px-3 py-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {rowActions(row)}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-3.5 py-2 border-t border-zinc-200 dark:border-slate-800 bg-zinc-50/50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500 dark:text-slate-400">
        <div>
          Showing {paginatedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
          {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} entries
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="xs"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
          <span className="px-2 text-xs font-medium text-zinc-700 dark:text-slate-300">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="xs"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
