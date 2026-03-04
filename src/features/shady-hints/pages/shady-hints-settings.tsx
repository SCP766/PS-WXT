import { useForm } from "react-hook-form";
import { useState, useEffect, use } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";
import { PSHeaderBar } from "@/src/components/header-bar";
import {
  PSTable,
  PSTableBody,
  PSTableCell,
  PSTableHead,
  PSTableHeader,
  PSTableRow,
} from "@/src/components/table";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faPencil,
  faSort,
  faSortUp,
  faSortDown,
} from "@fortawesome/free-solid-svg-icons";
import { ClueEntry } from "@/src/types/clue-entry";
import { shadyHintsStorage } from "../utility/clue_storage";
import {
  PSDialog,
  PSDialogContent,
  PSDialogDescription,
  PSDialogFooter,
  PSDialogHeader,
  PSDialogTitle,
} from "@/src/components/dialog";
import { PSButton } from "@/src/components/button";
import { PSInput } from "@/src/components/input";
import { exportClues } from "../utility/export_clues";
import { importClues } from "../utility/import_clues";

type ClueFormData = {
  clue: string;
  answer: string;
  cost: number | null;
  location: string;
  drops: string;
};

const initialFormValues: ClueFormData = {
  clue: "",
  answer: "",
  cost: null,
  location: "",
  drops: "",
};

export const ShadyHintsSettingsPage = () => {
  const [clues, setClues] = useState<ClueEntry[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingClue, setEditingClue] = useState<string | null>(null);
  const [clueToDelete, setClueToDelete] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClueFormData>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    loadClues();
  }, []);

  const loadClues = async () => {
    const clueAnswers = await shadyHintsStorage.getClueAnswers();
    setClues(clueAnswers);
  };

  const columns: ColumnDef<ClueEntry>[] = [
    {
      accessorKey: "clue",
      header: "Clue",
      cell: ({ row }) => <span className="italic">{row.getValue("clue")}</span>,
      size: 25,
    },
    {
      accessorKey: "answer",
      header: "Answer",
      cell: ({ row }) => (
        <span className="italic">{row.getValue("answer")}</span>
      ),
      size: 20,
    },
    {
        accessorKey: "cost",
        header: "Cost",
        cell: ({ row }) => <span className="italic">{row.getValue("cost")}</span>,
        size: 10,
    }
  ];

  const onSubmit = async (data: ClueFormData) => {
    const processedData: ClueEntry = {
      ...data,
      location: data.location
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      drops: data.drops
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    };

    if (editingClue) {
      await shadyHintsStorage.updateClueEntry(editingClue, processedData);
    } else {
      await shadyHintsStorage.addClueEntry(processedData);
    }
    setShowModal(false);
    setEditingClue(null);
    reset();
    loadClues();
  };

  const handleAdd = () => {
    setEditingClue(null);
    reset();
    setShowModal(true);
  };

  const handleEdit = (clue: ClueEntry) => {
    setEditingClue(clue.clue);
    reset({
      ...clue,
      location: clue.location.join(", "),
      drops: clue.drops.join(", "),
    });
    setShowModal(true);
  };

  const handleCancel = () => {
    setShowModal(false);
    setEditingClue(null);
    reset();
  };

  const handleDeleteClick = (clue: string) => {
    setClueToDelete(clue);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (clueToDelete) {
      await shadyHintsStorage.deleteClueEntry(clueToDelete);
      setShowDeleteConfirm(false);
      setClueToDelete(null);
      loadClues();
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setClueToDelete(null);
  };

  const handleExport = () => {
    exportClues(clues);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importClues(file);
      await loadClues();
      alert("Clues imported successfully!");
    } catch (error) {
      alert(
        "Error importing clues: " +
          (error instanceof Error ? error.message : error)
      );
    }

    event.target.value = "";
  };

  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col">
      <input
        type="file"
        accept="application/json"
        onChange={handleImport}
        style={{ display: "none" }}
        id="import-file-input"
      />
      <PSHeaderBar className="mb-[8px]">Shady Hints</PSHeaderBar>
      <div className="flex flex-col pl-[8px]">
        <span className="font-bold">
          Manage your clues here for easier solving!
        </span>
        <span className="italic">Quick Solve not included</span>
      </div>
      <PSHeaderBar className="mb-[8px]  mt-[8px]">Clues</PSHeaderBar>
      <div className="flex flex-row justify-between mb-[8px]">
        <div className="flex gap-[12px]">
          <PSButton onClick={handleExport}>Export Clues</PSButton>
          <PSButton
            onClick={() =>
              document.getElementById("import-file-input")?.click()
            }
          >
            Import Clues
          </PSButton>
        </div>
        <PSButton onClick={handleAdd}>Add Clue</PSButton>
      </div>
      <div className="flex flex-wrap gap-4 overflow-y-auto min-h-0">
        <PSTable>
          <PSTableHeader className="sticky top-0 z-10 bg-[#676550]">
            <PSTableHead className="w-[25%]">Clue</PSTableHead>
            <PSTableHead className="w-[20%]">Answer</PSTableHead>
            <PSTableHead className="w-[10%]">Cost</PSTableHead>
            <PSTableHead className="w-[20%]">Location</PSTableHead>
            <PSTableHead className="w-[15%]">Drops</PSTableHead>
            <PSTableHead className="w-[10%]">Action</PSTableHead>
          </PSTableHeader>
          <PSTableBody>
            {clues.map((clue) => (
              <PSTableRow key={clue.clue}>
                <PSTableCell>
                  <span className="italic">{clue.clue}</span>
                </PSTableCell>
                <PSTableCell>
                  <span className="font-bold">{clue.answer}</span>
                </PSTableCell>
                <PSTableCell>
                  {" "}
                  {clue.cost != null
                    ? clue.cost.toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                      })
                    : "-"}
                </PSTableCell>
                <PSTableCell>{clue.location.join(", ")}</PSTableCell>
                <PSTableCell>{clue.drops.join(", ")}</PSTableCell>
                <PSTableCell>
                  <div className="flex flex-row gap-[12px] justify-center">
                    <span
                      className="cursor-pointer text-[#96926f]"
                      onClick={() => handleEdit(clue)}
                    >
                      <FontAwesomeIcon icon={faPencil} />
                    </span>
                    <span
                      className="cursor-pointer text-[#96926f]"
                      onClick={() => handleDeleteClick(clue.clue)}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </span>
                  </div>
                </PSTableCell>
              </PSTableRow>
            ))}
          </PSTableBody>
        </PSTable>
      </div>

      <PSDialog open={showModal} onOpenChange={setShowModal}>
        <PSDialogContent className="p-6 w-[400px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <PSDialogHeader className="mb-4">
              <PSDialogTitle>
                {editingClue ? "Edit Clue" : "Add Clue"}
              </PSDialogTitle>
            </PSDialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Clue</label>
                <PSInput
                  type="text"
                  {...register("clue", { required: "Clue is required" })}
                  className={`w-full p-2 ${
                    errors.clue ? "border-red-500" : ""
                  }`}
                  placeholder="Enter clue"
                />
                {errors.clue && (
                  <span className="text-red-500 text-sm">
                    {errors.clue.message}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Answer <span className="text-red-500">*</span>
                </label>
                <PSInput
                  type="text"
                  {...register("answer", { required: "Answer is required" })}
                  className={`w-full p-2 ${
                    errors.answer ? "border-red-500" : ""
                  }`}
                  placeholder="Enter answer"
                />
                {errors.answer && (
                  <span className="text-red-500 text-sm">
                    {errors.answer.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Cost</label>
              <PSInput
                type="number"
                {...register("cost", {
                  setValueAs: (v) => {
                    if (v === "" || v === null || v === undefined) return null;
                    const num = Number(v);
                    return isNaN(num) ? null : num;
                  },
                })}
                className="w-full p-2"
                placeholder="Enter cost (optional)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <PSInput
                type="text"
                {...register("location")}
                className="w-full p-2"
                placeholder="Comma separated locations"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Drops</label>
              <PSInput
                type="text"
                {...register("drops")}
                className="w-full p-2"
                placeholder="Comma separated drops"
              />
            </div>
            <PSDialogFooter className="mt-6">
              <div className="flex flex-row gap-[12px]">
                <PSButton type="button" onClick={handleCancel}>
                  Cancel
                </PSButton>
                <PSButton type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : editingClue ? "Update" : "Add"}
                </PSButton>
              </div>
            </PSDialogFooter>
          </form>
        </PSDialogContent>
      </PSDialog>

      <PSDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <PSDialogContent className="p-6">
          <PSDialogHeader className="mb-4">
            <PSDialogTitle>Confirm Deletion</PSDialogTitle>
            <PSDialogDescription>
              Are you sure you want to delete this clue? This action cannot be
              undone.
            </PSDialogDescription>
          </PSDialogHeader>
          <PSDialogFooter className="mt-6">
            <div className="flex flex-row gap-[12px]">
              <PSButton type="button" onClick={handleDeleteCancel}>
                Cancel
              </PSButton>
              <PSButton type="button" onClick={handleDeleteConfirm}>
                Delete
              </PSButton>
            </div>
          </PSDialogFooter>
        </PSDialogContent>
      </PSDialog>
    </div>
  );
};
