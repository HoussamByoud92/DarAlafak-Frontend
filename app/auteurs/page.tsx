"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Search, Filter, Grid, List, BookOpen, Star, X, Calendar, GraduationCap, Briefcase } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import Image from "next/image"
import { authorsApi } from "@/lib/api"
import { toast } from "sonner"

interface Author {
  id: number
  name: string
  photo?: string
  description?: string
  books_count?: number
  rating?: number
  reviews_count?: number
  specialty?: string
  university?: string
  experience?: string
  created_at: string
}

export default function AuthorsPage() {
  const { t } = useTranslation()
  const [authors, setAuthors] = useState<Author[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const authorsPerPage = 12

  useEffect(() => {
    fetchAuthors()
  }, [currentPage, searchTerm, selectedSpecialty, sortBy])

  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const params: any = {
        page: currentPage,
        per_page: authorsPerPage,
        sort_by: sortBy,
        sort_order: "asc",
      }

      if (searchTerm.trim()) {
        params.search = searchTerm.trim()
      }

      if (selectedSpecialty !== "all") {
        params.specialty = selectedSpecialty
      }

      const response = await authorsApi.getAuthors(params)
      setAuthors(response.data.data || [])
      setCurrentPage(response.data.current_page || 1)
      setLastPage(response.data.last_page || 1)
      setTotal(response.data.total || 0)
    } catch (error) {
      console.error("Error fetching authors:", error)
      toast.error("فشل في تحميل المؤلفين")
    } finally {
      setLoading(false)
    }
  }

  const specialties = [...new Set(authors.map((author) => author.specialty).filter(Boolean))]

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedSpecialty("all")
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleViewProfile = (author: Author) => {
    setSelectedAuthor(author)
    setIsDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("authors.title", "المؤلفون")}</h1>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder={t("authors.searchPlaceholder", "ابحث عن مؤلف أو تخصص...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                {t("authors.filters", "فلاتر")}
              </Button>

              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">{t("authors.specialty", "التخصص")}</Label>
                  <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("authors.allSpecialties", "جميع التخصصات")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("authors.allSpecialties", "جميع التخصصات")}</SelectItem>
                      {specialties.map((specialty) => (
                        <SelectItem key={specialty} value={specialty!}>
                          {specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">{t("authors.sortBy", "ترتيب حسب")}</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">{t("authors.name", "الاسم")}</SelectItem>
                      <SelectItem value="books_count">{t("authors.booksCount", "عدد الكتب")}</SelectItem>
                      <SelectItem value="created_at">{t("authors.newest", "الأحدث")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
                    {t("authors.clearFilters", "مسح الفلاتر")}
                  </Button>
                </div>
              </div>

              <div className="mt-4 text-right">
                <span className="text-sm text-gray-600">
                  {t("authors.resultsCount", "{{count}} مؤلف", { count: total })}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Authors Grid/List */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#c7184e]"></div>
          </div>
        ) : authors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600 mb-4">{t("authors.noResults", "لم يتم العثور على نتائج")}</p>
            <Button onClick={clearFilters}>{t("authors.clearFilters", "مسح الفلاتر")}</Button>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
              }
            >
              {authors.map((author) => (
                <Card
                  key={author.id}
                  className={`group hover:shadow-xl transition-all duration-300 overflow-hidden ${
                    viewMode === "list" ? "flex flex-row" : "transform hover:-translate-y-1 text-center"
                  }`}
                >
                  <CardHeader className={`p-0 ${viewMode === "list" ? "w-48 flex-shrink-0" : "p-6"}`}>
                    <div
                      className={`relative overflow-hidden mx-auto ${
                        viewMode === "list" ? "h-full w-full" : "w-32 h-32 rounded-full"
                      }`}
                    >
                      <Image
                        src={author.photo || "/placeholder.svg?height=200&width=200"}
                        alt={author.name}
                        fill
                        className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                          viewMode === "grid" ? "rounded-full" : ""
                        }`}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className={`p-4 ${viewMode === "list" ? "flex-1 text-right" : "text-center"}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{author.name}</h3>
                    {author.specialty && (
                      <Badge className="mb-3 bg-blue-100 text-blue-800">{author.specialty}</Badge>
                    )}

                    <div className={`space-y-2 text-sm text-gray-600 ${viewMode === "list" ? "mb-4" : "mb-3"}`}>
                      <div className="flex items-center gap-2 justify-center">
                        <BookOpen className="w-4 h-4" />
                        <span>
                          {author.books_count || 0} {t("authors.books", "كتاب")}
                        </span>
                      </div>
                      {author.rating && author.rating > 0 && (
                        <div className="flex items-center gap-1 justify-center">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(author.rating!) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span>
                            {author.rating.toFixed(1)} ({author.reviews_count || 0})
                          </span>
                        </div>
                      )}
                      {viewMode === "list" && (
                        <>
                          {author.university && <div>{author.university}</div>}
                          {author.experience && (
                            <div>
                              {author.experience} {t("authors.experienceYears", "خبرة")}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <Button 
                      variant="outline" 
                      className="w-full bg-transparent"
                      onClick={() => handleViewProfile(author)}
                    >
                      {t("authors.viewProfile", "عرض الملف الشخصي")}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t("pagination.previous", "السابق")}
                  </Button>

                  {[...Array(lastPage)].map((_, i) => {
                    const page = i + 1
                    if (page === 1 || page === lastPage || (page >= currentPage - 2 && page <= currentPage + 2)) {
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          onClick={() => handlePageChange(page)}
                          className="w-10 h-10"
                        >
                          {page}
                        </Button>
                      )
                    } else if (page === currentPage - 3 || page === currentPage + 3) {
                      return (
                        <span key={page} className="px-2">
                          ...
                        </span>
                      )
                    }
                    return null
                  })}

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === lastPage}
                  >
                    {t("pagination.next", "التالي")}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Author Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-right">الملف الشخصي للمؤلف</DialogTitle>
            <DialogDescription className="text-right">
              معلومات تفصيلية عن المؤلف
            </DialogDescription>
            <Button
              variant="ghost"
              className="absolute left-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              onClick={() => setIsDialogOpen(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogHeader>
          
          {selectedAuthor && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
              <div className="md:col-span-1 flex flex-col items-center">
                <div className="relative w-48 h-48 rounded-full overflow-hidden mb-4">
                  <Image
                    src={selectedAuthor.photo || "/placeholder.svg?height=200&width=200"}
                    alt={selectedAuthor.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <h2 className="text-2xl font-bold text-center mb-2">{selectedAuthor.name}</h2>
                {selectedAuthor.specialty && (
                  <Badge className="text-lg px-3 py-1 bg-blue-100 text-blue-800">
                    {selectedAuthor.specialty}
                  </Badge>
                )}
              </div>
              
              <div className="md:col-span-2 space-y-4 text-right">
                {selectedAuthor.description && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">نبذة عن المؤلف</h3>
                    <p className="text-gray-700">{selectedAuthor.description}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-end gap-2">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="font-semibold">عدد الكتب</p>
                      <p className="text-gray-700">{selectedAuthor.books_count || 0} كتاب</p>
                    </div>
                  </div>
                  
                  {selectedAuthor.rating && selectedAuthor.rating > 0 && (
                    <div className="flex items-center justify-end gap-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <div>
                        <p className="font-semibold">التقييم</p>
                        <p className="text-gray-700">
                          {selectedAuthor.rating.toFixed(1)} ({selectedAuthor.reviews_count || 0} تقييم)
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {selectedAuthor.university && (
                    <div className="flex items-center justify-end gap-2">
                      <GraduationCap className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-semibold">الجامعة</p>
                        <p className="text-gray-700">{selectedAuthor.university}</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedAuthor.experience && (
                    <div className="flex items-center justify-end gap-2">
                      <Briefcase className="w-5 h-5 text-purple-500" />
                      <div>
                        <p className="font-semibold">سنوات الخبرة</p>
                        <p className="text-gray-700">{selectedAuthor.experience} سنة</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-end gap-2">
                    <Calendar className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold">تاريخ الانضمام</p>
                      <p className="text-gray-700">
                        {new Date(selectedAuthor.created_at).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button className="w-full">عرض جميع كتب المؤلف</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}