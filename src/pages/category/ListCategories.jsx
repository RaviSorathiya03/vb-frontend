"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, Loader2, Search, Edit, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { productCategoryList } from "@/services/api"
import CategoryModal from "@/components/modals/AddEditCategoryModal"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import { useSearchParams } from "react-router-dom"

export default function CategoryListPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const isModalOpen = searchParams.get("openModal") === "true"
  const setIsModalOpen =(open)=>{
    setSearchParams({ openModal: open })
  }

  // Fetch categories data
  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: productCategoryList,
  })

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search categories"]',
    shortcut: '/',
    enabled: true
  })

  // Add keyboard shortcut for adding category
  useKeyboardShortcut({
    shortcuts: [
      { 
        key: 'ctrl+a', 
        action: () => {
          setSelectedCategory(null)
          setIsModalOpen(true)
        }
      },
      { 
        key: 'meta+a', 
        action: () => {
          setSelectedCategory(null)
          setIsModalOpen(true)
        }
      }
    ],
    enabled: true
  })

  // Filter categories based on search query
  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (category.description && category.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  // Handle add new category
  const handleAddCategory = () => {
    setSelectedCategory(null)
    setIsModalOpen(true)
  }

  // Handle edit category
  const handleEditCategory = (category) => {
    setSelectedCategory(category)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold">Categories</h2>
        <Button onClick={handleAddCategory}>
          <Plus className="h-4 w-4 mr-2" />
          <span><u>A</u>dd Category</span>
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search categories... (Press / or space to search)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" onClick={() => setSearchQuery("")} className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white" disabled={!searchQuery}>
          Clear Filters
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading categories...</span>
        </div>
      ) : isError ? (
        <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>Error loading categories: {error?.message || "Unknown error"}</span>
          </div>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-6">
                    {searchQuery ? "No categories match your search criteria" : "No categories found"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCategories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.name}</TableCell>
                    <TableCell className="max-w-md truncate">{category.description || "No description"}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditCategory(category)}
                        className="flex items-center"
                      >
                        <Edit className="h-4 w-4 mr-1" /> Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Category Modal */}
      <CategoryModal
        category={selectedCategory}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => refetch()}
      />
    </div>
  )
}

