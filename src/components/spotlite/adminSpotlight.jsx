import {  Tag, Home, Package, Users, Plus, MessageCircle, UserPlus, PackagePlus, MessageCirclePlus } from "lucide-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { useState } from "react"
import { useNavigate } from "react-router-dom"


export default function AdminSpotlight({open, setOpen}) {
  const [searchValue, setSearchValue] = useState("")
  const navigate = useNavigate()


  // Navigation items for spotlight search
  const navigationItems = [
  {name:"Dashboard", icon:Home, path:"/admin", group:"Navigation"},
  {name:"Products", icon:Package, path:"/admin/products", group:"Navigation"},
  {name:"Raw Products", icon:Package, path:"/admin/raw-products", group:"Navigation"},
  {name:"Managers", icon:Users, path:"/admin/managers", group:"Navigation"},
  {name:"Categories", icon:Tag, path:"/admin/categories", group:"Navigation"},
  {name:"WhatsApp Service", icon:MessageCircle, path:"/admin/whatsapp", group:"Navigation"},
  {name:"Add Manager", icon:UserPlus, path:"/admin/managers?openModal=true", group:"Add"},
  {name:"Add Product", icon:PackagePlus, path:"/admin/products?openModal=true", group:"Add"},
  {name:"Add Category", icon:Plus, path:"/admin/categories?openModal=true", group:"Add"},
  {name:"Add WhatsApp Service", icon:MessageCirclePlus, path:"/admin/whatsapp?openModal=true", group:"Add"},
  {name:"Product Schema", icon:Package, path:"/admin/product-schema", group:"Navigation"},
  {name:"Add Product Schema", icon:PackagePlus, path:"/admin/product-schema/add", group:"Add"},
  {name:"Add Raw Product", icon:PackagePlus, path:"/admin/raw-products?openModal=true", group:"Add"},

  ]


  // Combine regular navigation items with client items
  const allNavigationItems = [...navigationItems]

  // Group navigation items by category
  const groupedItems = allNavigationItems.reduce((acc, item) => {
    if (!acc[item.group]) {
      acc[item.group] = []
    }
    acc[item.group].push(item)
    return acc
  }, {})
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
    <CommandInput 
      placeholder="Type a command or search..." 
      value={searchValue}
      onValueChange={setSearchValue}
    />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      {Object.entries(groupedItems).map(([group, items]) => (
        <CommandGroup key={group} heading={group}>
          {items.map((item) => 
          {
            return(
            <CommandItem
              key={item.path}
              onSelect={() => {
                navigate(item.path)
                setOpen(false)
              }}
            >
              
                <>
                  <div className="mr-2 flex h-4 w-4 items-center justify-center">
                    <div className="flex items-center">
                      <item.icon className="h-3 w-3" />
                    </div>
                  </div>
                  {item.name}
                </>
            </CommandItem>
          )})}
        </CommandGroup>
      ))}
    </CommandList>
  </CommandDialog>
  )
}