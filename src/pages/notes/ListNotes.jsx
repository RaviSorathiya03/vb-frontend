"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, FileText, Search } from "lucide-react";
import { toast } from "react-hot-toast";
import { noteList, deleteNote, noteById } from "@/services/api";
import AddUpdateNotes from "@/components/modals/AddUpdateNotes";
import { useParams, useSearchParams } from "react-router-dom";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { Input } from "@/components/ui/input";
import { NoPermission } from "@/components/ui/no-permission";
import { useHasPermission } from "@/context/PermissionsContext";
import ReadNote from "@/components/modals/ReadNote";

export default function NotesPage() {
  const { storeId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const queryClient = useQueryClient();

  // Separate modal states

  const isAddModalOpen = searchParams.get("openModal") === "true";

  const setIsAddModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isReadModalOpen, setIsReadModalOpen] = useState(false);

  const hasReadPermission = useHasPermission(storeId, "note.read");
  const hasCreatePermission = useHasPermission(storeId, "note.create");

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ["notes", storeId],
    queryFn: () => noteList(storeId),
    enabled: !!storeId && hasReadPermission,
  });

  const { data: selectedNote, isLoading: isNoteLoading } = useQuery({
    queryKey: ["note", selectedNoteId],
    queryFn: () => (selectedNoteId ? noteById(selectedNoteId) : null),
    enabled: !!selectedNoteId && (isEditModalOpen || isReadModalOpen),
  });

  useKeyboardShortcut({
    shortcuts: [
      { key: "ctrl+a", action: () => setIsAddModalOpen(true) },
      { key: "meta+a", action: () => setIsAddModalOpen(true) },
    ],
    enabled: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteNote(id),
    onSuccess: () => {
      toast.success("Note deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["notes", storeId] });
      setIsDeleteDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`Failed to delete note: ${error.message}`);
    },
  });

  const handleDelete = (id) => {
    setNoteToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (noteToDelete) {
      deleteMutation.mutate(noteToDelete);
    }
  };

  const handleRead = (note) => {
    setSelectedNoteId(note.id);
    setIsReadModalOpen(true);
    setIsEditModalOpen(false);
    setIsAddModalOpen(false);
  };

  const handleEdit = (note) => {
    setSelectedNoteId(note.id);
    setIsEditModalOpen(true);
    setIsReadModalOpen(false);
    setIsAddModalOpen(false);
  };

  const handleAdd = () => {
    setSelectedNoteId(null);
    setIsAddModalOpen(true);
    setIsEditModalOpen(false);
    setIsReadModalOpen(false);
  };

  const handleModalClose = () => {
    setIsAddModalOpen(false);
    setIsEditModalOpen(false);
    setIsReadModalOpen(false);
    setSelectedNoteId(null);
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Note Access Restricted"
        message="You don't have permission to view this note. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-xl sm:text-2xl font-bold flex items-center">
          Notes
        </h1>
        {hasCreatePermission && (
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            <span>
              <u>A</u>dd Note
            </span>
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 flex items-center gap-2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notes... (Press / or space to search)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
          <Button
            variant="outline"
            onClick={() => setSearchQuery("")}
            className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
            disabled={!searchQuery}
          >
            Clear Filters
          </Button>
        </div>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-gray-100 rounded-lg p-3">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : notes?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className=" border rounded-lg p-3 hover:shadow-sm transition-shadow"
              onClick={() => handleRead(note)}
              style={{ cursor: "pointer" }}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-medium line-clamp-1">
                  {note.title}
                </h3>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(note);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5 text-blue-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 hover:bg-red-50 hover:text-red-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(note.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">
                {note.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 border rounded-md bg-muted/20">
          <FileText className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
          <h3 className="text-lg font-medium mb-1">No notes found</h3>
          <p className="text-muted-foreground mb-3 text-sm">
            You haven't created any notes yet. Add your first note to get
            started.
          </p>
          {hasCreatePermission && (
            <Button onClick={handleAdd} className="mx-auto">
              <Plus className="h-4 w-4 mr-2" />
              <span>
                <u>A</u>dd Note
              </span>
            </Button>
          )}
        </div>
      )}

      <ReadNote
        open={isReadModalOpen}
        onOpenChange={(open) => {
          setIsReadModalOpen(open);
          if (!open) setSelectedNoteId(null);
        }}
        noteId={selectedNoteId}
        isLoading={isNoteLoading}
      />
      <AddUpdateNotes
        open={isAddModalOpen || isEditModalOpen}
        onOpenChange={(open) => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
          if (!open) setSelectedNoteId(null);
          setSearchParams({ openModal: "false" });
        }}
        storeId={storeId}
        note={
          isEditModalOpen && selectedNoteId && selectedNote
            ? selectedNote
            : null
        }
        isLoading={isNoteLoading}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete Note"
        description="Are you sure you want to delete this note? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Note"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
