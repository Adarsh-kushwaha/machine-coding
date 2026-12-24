import { useState } from "react";

import "./table.css";

const Table = ({ columns, data, isGlobalSearchEnabled }) => {
  const [sortState, setSortState] = useState(new Map());
  const [filterState, setFilterState] = useState(new Map());
  const [globalSearchText, setGlobalSearchText] = useState("");

  function defaultSort(type, cell1, cell2) {
    const a = cell1;
    const b = cell2;

    if (type === "number") {
      return Number(a) - Number(b);
    }

    return String(a ?? "").localeCompare(String(b ?? ""), undefined, {
      numeric: true,
      sensitivity: "base",
    });
  }

  function handleSort(column) {
    if (!column.sortable) {
      return;
    }
    const current = sortState.get(column.id);
    const next = new Map();
    if (!current) {
      next.set(column.id, "asc");
    } else if (current === "asc") {
      next.set(column.id, "dsc");
    }

    setSortState(next);
  }

  function handleFilter(column, value) {
    if (!column.filterable) {
      return;
    }

    const next = new Map(filterState);
    if (!value) {
      next.delete(column.id);
    } else {
      next.set(column.id, value);
    }

    setFilterState(next);
  }

  function filterableColumn() {
    return columns.filter((col) => col.filterable);
  }

  // Raw value for sort/search/filter. Columns can override via getValue.
  function getCellValue(row, column) {
    return column.getValue ? column.getValue(row) : row[column.id];
  }

  function processData() {
    // Step 1: global search across all columns
    function applySearch(rows) {
      const query = globalSearchText.trim().toLowerCase();
      if (!query) return rows;

      return rows.filter((row) =>
        columns.some((column) =>
          String(getCellValue(row, column) ?? "")
            .toLowerCase()
            .includes(query),
        ),
      );
    }

    // Step 2: column filters (row must match every active filter)
    function applyFilters(rows) {
      if (filterState.size === 0) return rows;

      return rows.filter((row) =>
        [...filterState.entries()].every(
          ([colId, value]) => {
            const column = columns.find((c) => c.id === colId);
            return column ? getCellValue(row, column) === value : true;
          },
        ),
      );
    }

    // Step 3: sort by the active column
    function applySort(rows) {
      if (sortState.size === 0) return rows;

      const [columnId, direction] = [...sortState.entries()][0];
      const column = columns.find((c) => c.id === columnId);
      if (!column) return rows;

      return [...rows].sort((a, b) => {
        const res = defaultSort(
          column.type,
          getCellValue(a, column),
          getCellValue(b, column),
        );
        return direction === "asc" ? res : -res;
      });
    }

    let rows = [...data];
    rows = applySearch(rows);
    rows = applyFilters(rows);
    rows = applySort(rows);
    return rows;
  }

  const processedData = processData();

  const sortIcon = (columnId) => {
    const s = sortState.get(columnId);
    if (!s) return " ↕";
    return s === "asc" ? " ▲" : " ▼";
  };

  function handleSearch(e) {
    e.preventDefault();
    const value = e.target.value;
    setGlobalSearchText(value);
  }

  console.log(filterState);

  return (
    <div>
      {isGlobalSearchEnabled && (
        <div className="search-box">
          <input
            placeholder="Search by anything..."
            value={globalSearchText}
            onChange={(e) => handleSearch(e)}
          />
        </div>
      )}

      {filterableColumn().map((col) => (
        <div key={col.id} className="filter">
          <label>Select {col.label}</label>
          {col.filterOptions ? (
            <select
              key={col.id}
              value={filterState.get(col.id) ?? ""}
              onChange={(e) => handleFilter(col, e.target.value)}
            >
              <option value="">All</option>
              {col.filterOptions?.map((option, index) => (
                <option key={index} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input />
          )}
        </div>
      ))}

      <table>
        <thead>
          <tr>
            {columns.map((header) => (
              <th onClick={() => handleSort(header)} key={header.id}>
                {header.label}
                {header.sortable && <span>{sortIcon(header.id)}</span>}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {processedData.map((product) => (
            <tr key={product.id}>
              {columns.map((col) => (
                <td key={col.id}>
                  {col.render
                    ? col.render(product)
                    : getCellValue(product, col)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
