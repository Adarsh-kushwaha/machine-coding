import React, { useEffect, useState } from "react";
import Table from "../components/table/table";

const StarRating = ({ value, count }) => {
  const full = Math.round(value);
  return (
    <span title={`${value} / 5`} style={{ color: "#f5a623", whiteSpace: "nowrap" }}>
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
      <small style={{ color: "#888" }}> ({count})</small>
    </span>
  );
};

const columns = [
  {
    id: "id",
    label: "S.No",
    type: "number"
  },
  {
    id: "title",
    label: "title",
    type: "text",
    sortable: true,
    filterable: false
  },
  {
    id: "price",
    label: "Price",
    type: "number",
    sortable: true,
    filterable: true
  },
  {
    id: "category",
    label: "category",
    type: "number",
    sortable: false,
    filterable: true,
    filterOptions: [
      "electronics",
      "jewelery",
      "men's clothing",
      "women's clothing",
    ],
  },
  {
    id: "rating",
    label: "Rating",
    type: "number",
    sortable: true,
    filterable: false,
    getValue: (row) => row.rating?.rate,
    render: (row) => (
      <StarRating
        value={row.rating?.rate ?? 0}
        count={row.rating?.count ?? 0}
      />
    ),
  },
]

const DataTable = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then((json) => setProducts(json)).catch((err) => console.error(err)).finally(() => setLoading(false))
  }, []);

  console.log(products)



  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h2>Users</h2>
      <Table
        columns={columns}
        data={products}
        isGlobalSearchEnabled={true}
      />
    </div>
  );
};

export default DataTable;
