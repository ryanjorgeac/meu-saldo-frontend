import React from "react";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import { FaArrowTrendUp, FaArrowTrendDown } from "react-icons/fa6";
import { BREAKPOINTS, useMediaQuery } from "../../hooks/useMediaQuery";
import CategoryChip from "./CategoryChip";
import "./TransactionsTable.css";

function SortableHeader({ label, field, sortField, sortDirection, onSort }) {
  const isActive = sortField === field;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSort(field);
    }
  };

  return (
    <th
      className="sortable-header"
      onClick={() => onSort(field)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-sort={isActive ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}
    >
      <span className="header-content">
        {label}
        <span className="sort-arrows">
          <span className={`sort-arrow up ${isActive && sortDirection === "asc" ? "active" : ""}`}>↑</span>
          <span className={`sort-arrow down ${isActive && sortDirection === "desc" ? "active" : ""}`}>↓</span>
        </span>
      </span>
    </th>
  );
}

function TransactionItem({ transaction, isTabletUp, onEditTransaction, onDeleteTransaction }) {
  const isExpense = transaction.type === "EXPENSE";
  const description = (
    <div className="transaction-description">
      <span aria-hidden="true" className={`transaction-icon ${isExpense ? "expense-icon" : "income-icon"}`}>
        {isExpense ? <FaArrowTrendDown size="0.75rem" /> : <FaArrowTrendUp size="0.75rem" />}
      </span>
      <div className="transaction-desc-text">
        <span className="transaction-title">{transaction.description}</span>
        <span className="transaction-type-label">{isExpense ? "Despesa" : "Receita"}</span>
      </div>
    </div>
  );
  const amount = (
    <span className={isExpense ? "expense-value" : "income-value"}>
      {isExpense ? "-" : "+"}R${transaction.amount}
    </span>
  );
  const category = <CategoryChip categoryName={transaction.categoryName} color={transaction.categoryColor} />;
  const actions = (
    <div className="transaction-actions">
      <button
        type="button"
        className="transaction-action-btn transaction-action-btn--edit"
        onClick={() => onEditTransaction(transaction)}
        title="Editar"
        aria-label="Editar transação"
      >
        <FaPencilAlt size="0.875rem" />
      </button>
      <button
        type="button"
        className="transaction-action-btn transaction-action-btn--delete"
        onClick={() => onDeleteTransaction(transaction)}
        title="Excluir"
        aria-label="Excluir transação"
      >
        <FaTrash size="0.875rem" />
      </button>
    </div>
  );

  if (!isTabletUp) {
    return (
      <li className="transaction-card">
        <div className="transaction-card__summary">
          {description}
          {amount}
        </div>
        {category}
        <div className="transaction-card__footer">
          <span>{transaction.date.replace(/^0(?=\d de )/, "")}</span>
          {actions}
        </div>
      </li>
    );
  }

  return (
    <tr>
      <td>{description}</td>
      <td>{amount}</td>
      <td>{category}</td>
      <td>{transaction.date}</td>
      <td>{actions}</td>
    </tr>
  );
}

function TransactionsTable({ transactions, onEditTransaction, onDeleteTransaction, sortField, sortDirection, onSort }) {
  const isTabletUp = useMediaQuery(BREAKPOINTS.sm, true);
  const items = transactions.map((transaction) => (
    <TransactionItem
      key={transaction.id}
      transaction={transaction}
      isTabletUp={isTabletUp}
      onEditTransaction={onEditTransaction}
      onDeleteTransaction={onDeleteTransaction}
    />
  ));

  if (!isTabletUp) {
    return (
      <>
        <div className="transactions-mobile-sort">
          <select
            aria-label="Ordenar por"
            className="transactions-mobile-sort__select"
            value={sortField}
            onChange={(e) => {
              if (e.target.value !== sortField) onSort(e.target.value);
            }}
          >
            <option value="date">Data</option>
            <option value="description">Descrição</option>
            <option value="amount">Valor</option>
            <option value="categoryName">Categoria</option>
          </select>
          <button
            type="button"
            className="transactions-mobile-sort__dir"
            aria-label={sortDirection === "asc" ? "Ordem crescente" : "Ordem decrescente"}
            onClick={() => onSort(sortField)}
          >
            {sortDirection === "asc" ? "↑ Crescente" : "↓ Decrescente"}
          </button>
        </div>
        {items.length === 0 ? (
          <p className="no-transactions">Nenhuma transação encontrada</p>
        ) : (
          <ul className="transactions-cards-list">{items}</ul>
        )}
      </>
    );
  }

  return (
    <table className="transactions-table">
      <thead className="transactions-table-header">
        <tr>
          <SortableHeader label="Descrição" field="description" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
          <SortableHeader label="Valor" field="amount" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
          <SortableHeader label="Categoria" field="categoryName" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
          <SortableHeader label="Data" field="date" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
          <th className="actions-header">Ações</th>
        </tr>
      </thead>
      <tbody>
        {transactions.length === 0 ? (
          <tr>
            <td colSpan="5" className="no-transactions">
              Nenhuma transação encontrada
            </td>
          </tr>
        ) : items}
      </tbody>
    </table>
  );
}

export default TransactionsTable;
