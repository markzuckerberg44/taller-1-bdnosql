"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import type { Garment, CreateGarmentPayload } from "@/garments";

interface AttributeRow {
  key: string;
  value: string;
}

export default function AdminPage() {
  const [garments, setGarments] = useState<Garment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Garment | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [attrRows, setAttrRows] = useState<AttributeRow[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const fetchGarments = useCallback(async () => {
    try {
      const response = await fetch("/api/garments");
      const result = await response.json();
      if (result.success) {
        setGarments(result.data);
      }
    } catch {
      showToast("Error al cargar vehículos", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGarments();
  }, [fetchGarments]);

  useEffect(() => {
    if (toast) {
      const timeout = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timeout);
    }
  }, [toast]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  const resetForm = () => {
    setName("");
    setCategory("");
    setPrice("");
    setImageUrl("");
    setDescription("");
    setAttrRows([]);
    setEditingGarment(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (garment: Garment) => {
    setEditingGarment(garment);
    setName(garment.name);
    setCategory(garment.category);
    setPrice(String(garment.price));
    setImageUrl(garment.imageUrl);
    setDescription(garment.description);
    setAttrRows(
      Object.entries(garment.attributes).map(([key, value]) => ({
        key,
        value: Array.isArray(value) ? value.join(", ") : String(value),
      }))
    );
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const addAttributeRow = () => {
    setAttrRows([...attrRows, { key: "", value: "" }]);
  };

  const updateAttributeRow = (
    index: number,
    field: "key" | "value",
    val: string
  ) => {
    const updated = [...attrRows];
    updated[index][field] = val;
    setAttrRows(updated);
  };

  const removeAttributeRow = (index: number) => {
    setAttrRows(attrRows.filter((_, i) => i !== index));
  };

  const buildAttributes = (): Record<string, string | string[]> => {
    const attrs: Record<string, string | string[]> = {};
    for (const row of attrRows) {
      if (row.key.trim() && row.value.trim()) {
        if (row.value.includes(",")) {
          attrs[row.key.trim()] = row.value.split(",").map((v) => v.trim());
        } else {
          attrs[row.key.trim()] = row.value.trim();
        }
      }
    }
    return attrs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || !price.trim()) return;

    setSubmitting(true);

    try {
      const payload: CreateGarmentPayload = {
        name: name.trim(),
        category: category.trim().toLowerCase(),
        price: Number(price),
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        attributes: buildAttributes(),
      };

      if (editingGarment) {
        const response = await fetch(`/api/garments/${editingGarment.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await response.json();

        if (result.success) {
          showToast("Vehículo actualizado", "success");
          closeModal();
          await fetchGarments();
        } else {
          showToast(result.error, "error");
        }
      } else {
        const response = await fetch("/api/garments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await response.json();

        if (result.success) {
          showToast("Vehículo creado exitosamente", "success");
          closeModal();
          await fetchGarments();
        } else {
          showToast(result.error, "error");
        }
      }
    } catch {
      showToast("Operación fallida", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      const response = await fetch(`/api/garments/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (result.success) {
        showToast("Vehículo eliminado", "success");
        setDeleteTarget(null);
        await fetchGarments();
      } else {
        showToast(result.error, "error");
      }
    } catch {
      showToast("Error al eliminar vehículo", "error");
    }
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(p);
  };

  return (
    <div className={styles.page}>
      <nav className={styles.navbar}>
        <Link href="/" className={styles.logo}>
          Vehiculos certeros increibles
        </Link>
        <div className={styles.navLinks}>
          <Link href="/" className={styles.navLink}>
            ← Volver a la Tienda
          </Link>
        </div>
      </nav>

      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h1 className={styles.title}>Panel de Administración</h1>
            <p className={styles.subtitle}>
              {garments.length} vehículo{garments.length !== 1 && "s"} en
              base de datos
            </p>
          </div>
          <button
            className={styles.btnAdd}
            onClick={openCreateModal}
            id="btn-add-vehicle"
          >
            + Agregar Vehículo
          </button>
        </div>

        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Cargando...</p>
        ) : garments.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🏎️</div>
            <h2 className={styles.emptyTitle}>Sin vehículos aún</h2>
            <p className={styles.emptyText}>
              Hacé click en &quot;+ Agregar Vehículo&quot; para crear el primero
            </p>
          </div>
        ) : (
          <table className={styles.table} id="garments-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Atributos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {garments.map((garment) => (
                <tr key={garment.id} id={`row-${garment.id}`}>
                  <td className={styles.cellName}>{garment.name}</td>
                  <td>
                    <span className={styles.cellCategory}>
                      {garment.category}
                    </span>
                  </td>
                  <td className={styles.cellPrice}>
                    {formatPrice(garment.price)}
                  </td>
                  <td>
                    <div className={styles.cellAttrs}>
                      {Object.entries(garment.attributes)
                        .slice(0, 3)
                        .map(([key, val]) => (
                          <span key={key} className={styles.attrChip}>
                            {key}:{" "}
                            {Array.isArray(val) ? val.join(", ") : String(val)}
                          </span>
                        ))}
                      {Object.keys(garment.attributes).length > 3 && (
                        <span className={styles.attrChip}>
                          +{Object.keys(garment.attributes).length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className={styles.cellActions}>
                      <button
                        className={`${styles.btnIcon} ${styles.btnEdit}`}
                        onClick={() => openEditModal(garment)}
                        title="Editar"
                        id={`edit-${garment.id}`}
                      >
                        ✏️
                      </button>
                      <button
                        className={`${styles.btnIcon} ${styles.btnDelete}`}
                        onClick={() => setDeleteTarget(garment)}
                        title="Eliminar"
                        id={`delete-${garment.id}`}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className={styles.modal} id="garment-form-modal">
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {editingGarment ? "Editar Vehículo" : "Nuevo Vehículo"}
              </h2>
              <button
                className={styles.modalClose}
                onClick={closeModal}
                id="close-modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formRow}>
                <div className={styles.inputGroup}>
                  <label htmlFor="input-name" className={styles.label}>
                    Nombre
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Porsche 911 Turbo S"
                    required
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label htmlFor="input-category" className={styles.label}>
                    Categoría
                  </label>
                  <input
                    id="input-category"
                    type="text"
                    className={styles.input}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. sports, sedan, suv"
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.inputGroup}>
                  <label htmlFor="input-price" className={styles.label}>
                    Precio (USD)
                  </label>
                  <input
                    id="input-price"
                    type="number"
                    className={styles.input}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 276000"
                    required
                    min="0"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label htmlFor="input-image" className={styles.label}>
                    URL de Imagen
                  </label>
                  <input
                    id="input-image"
                    type="text"
                    className={styles.input}
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="input-description" className={styles.label}>
                  Descripción
                </label>
                <textarea
                  id="input-description"
                  className={`${styles.input} ${styles.textarea}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describí el vehículo..."
                />
              </div>

              <div className={styles.attrsSection}>
                <div className={styles.attrsSectionHeader}>
                  <span className={styles.attrsSectionTitle}>
                    Atributos Dinámicos
                  </span>
                  <button
                    type="button"
                    className={styles.btnAddAttr}
                    onClick={addAttributeRow}
                    id="btn-add-attr"
                  >
                    + Agregar
                  </button>
                </div>

                {attrRows.length === 0 ? (
                  <p className={styles.emptyAttrs}>
                    Sin atributos — hacé click en &quot;+ Agregar&quot; para crear
                    campos personalizados
                  </p>
                ) : (
                  <div className={styles.attrRows}>
                    {attrRows.map((row, i) => (
                      <div key={i} className={styles.attrRow}>
                        <input
                          className={styles.attrInput}
                          value={row.key}
                          onChange={(e) =>
                            updateAttributeRow(i, "key", e.target.value)
                          }
                          placeholder="Nombre del atributo"
                        />
                        <input
                          className={styles.attrInput}
                          value={row.value}
                          onChange={(e) =>
                            updateAttributeRow(i, "value", e.target.value)
                          }
                          placeholder="Valor (usá comas para listas)"
                        />
                        <button
                          type="button"
                          className={styles.btnRemoveAttr}
                          onClick={() => removeAttributeRow(i)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.formActions}>
                <button
                  type="submit"
                  className={styles.btnSubmit}
                  disabled={submitting}
                  id="btn-submit"
                >
                  {submitting
                    ? "Guardando..."
                    : editingGarment
                    ? "Actualizar Vehículo"
                    : "Crear Vehículo"}
                </button>
                <button
                  type="button"
                  className={styles.btnCancel}
                  onClick={closeModal}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className={styles.confirmModal} id="delete-confirm">
          <div className={styles.confirmContent}>
            <div className={styles.confirmIcon}>⚠️</div>
            <h3 className={styles.confirmTitle}>Eliminar Vehículo</h3>
            <p className={styles.confirmText}>
              ¿Estás seguro de eliminar &quot;{deleteTarget.name}&quot;?
              Esta acción no se puede deshacer.
            </p>
            <div className={styles.confirmBtns}>
              <button
                className={styles.btnConfirmCancel}
                onClick={() => setDeleteTarget(null)}
              >
                Cancelar
              </button>
              <button
                className={styles.btnConfirmDelete}
                onClick={handleDelete}
                id="btn-confirm-delete"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`${styles.toast} ${toast.type === "success" ? styles.toastSuccess : styles.toastError
            }`}
          id="toast"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
