import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  Activity,
  CalendarDays,
  Clock3,
  Users,
  Star,
  ArrowLeft,
  Award,
  Gift,
  CheckCircle,
  XCircle,
  Settings,
  Globe,
  Edit2,
  Trash2,
  Mail,
  Search,
  MapPin,
  Sparkles,
  Loader2,
  Send,
  Download,
  Copy,
  Plus,
  X,
  Upload,
  Building2,
  Phone,
} from "lucide-react";
import AppLayout from "../layouts/AppLayout";
import { useAuth } from "../context/AuthContext";
import { useBranchContext } from "../context/BranchContext";
import api from "../api/client";
import Card from "../components/Card";
import FinanceComponent from "../components/FinanceComponent";
import CariComponent from "../components/CariComponent";
import TablesManager from "../components/TablesManager";
import AnalyticsInsightsPanel from "../components/AnalyticsInsightsPanel";
import PhoneCallLink from "../components/PhoneCallLink";
import UpcomingReminderBar, { formatRemainingBadge } from "../components/UpcomingReminderBar";
import Modal, { ConfirmModal } from "../components/Modal";
import InventoryPage from "./InventoryPage";

const statusClasses = {
  pending: "bg-amber-100 text-amber-700",
  arrived: "bg-emerald-100 text-emerald-700",
  no_show: "bg-rose-100 text-rose-700",
  completed: "bg-indigo-100 text-indigo-700",
  cancelled: "bg-slate-200 text-slate-700",
};

export default function BusinessPage() {
  const { user } = useAuth();
  const { selectedBranch: activeBranch } = useBranchContext();
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = location.pathname.includes("services")
    ? "services"
    : location.pathname.includes("customers")
      ? "customers"
      : location.pathname.includes("appointments")
        ? "appointments"
        : location.pathname.includes("tables")
          ? "tables"
          : location.pathname.includes("campaigns")
            ? "campaigns"
            : location.pathname.includes("finance")
              ? "finance"
              : location.pathname.includes("cari")
                ? "cari"
                : location.pathname.includes("inventory")
                  ? "inventory"
                  : location.pathname.includes("staff")
                    ? "staff"
                    : location.pathname.includes("branches")
                      ? "branches"
                      : location.pathname.includes("settings")
                        ? "settings"
                        : "dashboard";

  const handleTabChange = (tab) => {
    if (tab === "dashboard") navigate("/business");
    else navigate(`/business/${tab}`);
  };

  // State Yönetimi
  const [dash, setDash] = useState(null);
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [recurringSubmitting, setRecurringSubmitting] = useState(false);
  const [recurringForm, setRecurringForm] = useState({
    customer_id: "",
    service_id: "",
    staff_id: "",
    date: "",
    time: "10:00",
    frequency: "weekly",
    occurrences: 4,
    guest_count: 1,
    note: "",
  });
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", time: "" });
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState(false);

  const handleCreateRecurring = async (e) => {
    e.preventDefault();
    if (!recurringForm.date || !recurringForm.time) {
      toast.error("Lütfen başlangıç tarihi ve saati seçin.");
      return;
    }
    try {
      setRecurringSubmitting(true);
      const starts_at = new Date(`${recurringForm.date}T${recurringForm.time}:00+03:00`).toISOString();
      const { data } = await api.post("/business/appointments/recurring", {
        customer_id: recurringForm.customer_id || undefined,
        service_id: recurringForm.service_id || undefined,
        staff_id: recurringForm.staff_id || null,
        starts_at,
        frequency: recurringForm.frequency,
        occurrences: Number(recurringForm.occurrences) || 4,
        guest_count: Number(recurringForm.guest_count) || 1,
        note: recurringForm.note,
      });
      toast.success(data?.message || "Düzenli randevular oluşturuldu!");
      setShowRecurringModal(false);
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Düzenli randevu oluşturulamadı.");
    } finally {
      setRecurringSubmitting(false);
    }
  };

  const handleBusinessReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleForm.date || !rescheduleForm.time) {
      toast.error("Yeni tarih ve saat seçin.");
      return;
    }
    try {
      setRescheduleSubmitting(true);
      const starts_at = new Date(`${rescheduleForm.date}T${rescheduleForm.time}:00+03:00`).toISOString();
      await api.patch(`/business/appointments/${rescheduleTarget._id}/reschedule`, {
        starts_at,
      });
      toast.success("Randevu/rezervasyon başarıyla ertelendi!");
      setRescheduleTarget(null);
      loadAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erteleme başarısız oldu.");
    } finally {
      setRescheduleSubmitting(false);
    }
  };
  const [appointments, setAppointments] = useState([]);
  const [campaigns, setCampaigns] = useState({
    whatsapp: "",
    instagram: "",
    facebook: "",
  });
  const [activePlatformTab, setActivePlatformTab] = useState("whatsapp");
  const [editingService, setEditingService] = useState(null);
  const [staff, setStaff] = useState([]);
  const [editingStaff, setEditingStaff] = useState(null);
  const [isSubmittingService, setIsSubmittingService] = useState(false);
  const [isSubmittingStaff, setIsSubmittingStaff] = useState(false);
  const [newServiceConsumedProducts, setNewServiceConsumedProducts] = useState([]);
  const [newServiceAssignedStaff, setNewServiceAssignedStaff] = useState([]);
  const [staffWorkingHours, setStaffWorkingHours] = useState([]);
  const [staffPerformance, setStaffPerformance] = useState([]);

  // Randevu Filtreleri
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // AI Form
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("");
  const [target, setTarget] = useState("");
  const [segment, setSegment] = useState("all");
  const [duration, setDuration] = useState("");
  const [creditsRemaining, setCreditsRemaining] = useState(5);

  // Yeni Özellik Stateleri
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loyaltySettings, setLoyaltySettings] = useState({
    symbol: "⭐",
    threshold: 5,
  });
  const [redeemForm, setRedeemForm] = useState({
    reward_code: "",
    customer_id: "",
  });
  const [themeColor, setThemeColor] = useState("#3B82F6");
  const [verifyCodes, setVerifyCodes] = useState({});
  const [sendingCampaign, setSendingCampaign] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [customMessage, setCustomMessage] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [csvFile, setCsvFile] = useState(null);
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);

  // Branch Management States
  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDeleteBranchModal, setShowDeleteBranchModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [branchForm, setBranchForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    address: "",
  });

  // Walk-in Modal States
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInCustomer, setWalkInCustomer] = useState(null);
  const [walkInNewCustomer, setWalkInNewCustomer] = useState({ name: "", phone: "" });
  const [walkInServices, setWalkInServices] = useState([]);
  const [searchingCustomer, setSearchingCustomer] = useState(false);

  // Extra Service Modal States
  const [showExtraServiceModal, setShowExtraServiceModal] = useState(false);
  const [selectedAppointmentForExtra, setSelectedAppointmentForExtra] = useState(null);
  const [extraServicesToAdd, setExtraServicesToAdd] = useState([]);

  // AI Visual Studio States
  const [imagePrompt, setImagePrompt] = useState("");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState("");
  const [compositeImageUrl, setCompositeImageUrl] = useState("");
  const [imageFormat, setImageFormat] = useState("post");
  const [showTokenModal, setShowTokenModal] = useState(false);

  // Settings State
  const [settings, setSettings] = useState({
    name: "",
    address: "",
    theme_color: "#3B82F6",
    logo_url: "",
    map_url: "",
    about_text: "",
    whatsapp_token: "",
    whatsapp_phone_number_id: "",
    bookingSettings: {
      bufferTime: 10,
      maxConcurrent: 1,
      slotInterval: 30,
      cancellationBuffer: 120,
    },
    integrations: {
      whatsappEnabled: true,
      googleCalendar: false,
      appleCalendar: false,
    },
    auto_approve_appointments: true,
  });

  // Block Time Modal State
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockForm, setBlockForm] = useState({
    date: "",
    startTime: "",
    endTime: "",
    note: "",
  });
  const [blockTab, setBlockTab] = useState("custom");
  const [workingHours, setWorkingHours] = useState({
    monday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    tuesday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    wednesday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    thursday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    friday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    saturday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
    sunday: { open: "09:00", close: "17:00", isClosed: false, breaks: [] },
  });
  const [isAllDayBlock, setIsAllDayBlock] = useState(false);
  const [blockEndDate, setBlockEndDate] = useState("");

  // Delete Confirmation Modal State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: null,
    id: null,
    name: "",
  });

  // Service Edit Modal State
  const [showServiceEditModal, setShowServiceEditModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    duration: "",
    price: "",
    description: "",
    critical_points: "",
    process_steps: "",
    is_online: false,
    consumed_products: [],
    assigned_staff: [],
  });
  const [products, setProducts] = useState([]);

  const load = async () => {
    try {
      const [d, s, c, a, st, settingsRes, productsRes] = await Promise.all([
        api.get("/business/dashboard"),
        api.get("/business/services"),
        api.get("/business/customers"),
        api.get("/business/appointments"),
        api.get("/business/staff"),
        api.get("/business/settings"),
        api.get("/business/products"),
      ]);
      setDash(d.data);
      setServices(s.data);
      setCustomers(
        c.data?.data ||
          c.data?.customers ||
          (Array.isArray(c.data) ? c.data : []),
      );
      setAppointments(a.data);
      setStaff(st.data);
      setProducts(productsRes.data || []);

      const bData = settingsRes.data;
      if (bData) {
        setSettings((prev) => ({
          ...prev,
          business_type: bData.business_type || "appointment",
          name: bData.name || "",
          address: bData.address || "",
          theme_color: bData.theme_color || "#3B82F6",
          logo_url: bData.logo_url || "",
          map_url: bData.map_url || "",
          about_text: bData.about_text || "",
          whatsapp_token: bData.whatsapp_token || "",
          whatsapp_phone_number_id: bData.whatsapp_phone_number_id || "",
          is_loyalty_enabled: bData.is_loyalty_enabled ?? true,
          bookingSettings: bData.bookingSettings || {
            bufferTime: 10,
            maxConcurrent: 1,
            slotInterval: 30,
            cancellationBuffer: 120,
          },
          integrations: bData.integrations || {
            whatsappEnabled: true,
            googleCalendar: false,
            appleCalendar: false,
          },
          auto_approve_appointments: bData.auto_approve_appointments ?? true,
        }));

        setDash((prev) => ({
          ...prev,
          about_text: bData.about_text || "",
          map_url: bData.map_url || "",
          plan: bData.plan || "physical",
          extraFeatures: bData.extraFeatures || {},
        }));

        setLoyaltySettings({
          threshold: bData.reward_threshold || 10,
          symbol: bData.loyalty_symbol || "⭐",
        });

        setCreditsRemaining(bData.ai_campaign_credits ?? 5);
      }

      if (selectedCustomer) {
        const updatedCustomer = c.data.find(
          (customer) => customer._id === selectedCustomer._id,
        );
        if (updatedCustomer) {
          setSelectedCustomer(updatedCustomer);
        }
      }
    } catch (error) {
      console.error("Load error:", error);

      if (
        error.response?.data?.require_apply ||
        error.response?.status === 404
      ) {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        storedUser.business_id = "pending";
        localStorage.setItem("user", JSON.stringify(storedUser));
        window.location.replace("/apply");
        return;
      }

      toast.error(
        error.response?.data?.message || "Veriler yüklenirken hata oluştu.",
      );
    }
  }; // DÜZELTİLDİ: Fazladan parantezler silindi

  const loadAppointments = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedDate) {
        const formattedDate = new Date(
          selectedDate.getTime() - selectedDate.getTimezoneOffset() * 60000,
        )
          .toISOString()
          .split("T")[0];
        params.append("date", formattedDate);
      }
      if (searchTerm) {
        params.append("search", searchTerm);
      }
      if (statusFilter) {
        params.append("status", statusFilter);
      }

      const response = await api.get(
        `/business/appointments?${params.toString()}`,
      );
      setAppointments(response.data);
    } catch (error) {
      console.error("Randevular yüklenirken hata:", error);
      toast.error(
        error.response?.data?.message || "Randevular yüklenirken hata oluştu.",
      );
    }
  };

  useEffect(() => {
    load();
  }, [activeBranch?.business_id]);

  useEffect(() => {
    if (activeTab === "branches") {
      loadBranches();
    }
  }, [activeTab]);

  useEffect(() => {
    loadAppointments();
  }, [selectedDate, searchTerm, statusFilter, activeBranch?.business_id]);

  const handleBlockTime = async (e) => {
    e.preventDefault();
    try {
      if (blockTab === "weekly") {
        await api.put("/business/settings", { workingHours });
        toast.success("Çalışma saatleri güncellendi!");
      } else {
        const startDate = new Date(blockForm.date);
        const endDate = blockEndDate
          ? new Date(blockEndDate)
          : new Date(blockForm.date);

        const appointmentsToCreate = [];
        let currentDate = new Date(startDate);

        while (currentDate <= endDate) {
          let startsAtISO, endsAtISO;

          if (isAllDayBlock) {
            const dateStr = currentDate.toISOString().split("T")[0];
            const startDateTime = new Date(dateStr + "T00:00:00");
            const endDateTime = new Date(dateStr + "T23:59:59");

            if (
              isNaN(startDateTime.getTime()) ||
              isNaN(endDateTime.getTime())
            ) {
              toast.error("Geçersiz tarih formatı");
              return;
            }

            startsAtISO = startDateTime.toISOString();
            endsAtISO = endDateTime.toISOString();
          } else {
            const dateStr = currentDate.toISOString().split("T")[0];
            const startDateTime = new Date(
              dateStr + "T" + blockForm.startTime + ":00",
            );
            const endDateTime = new Date(
              dateStr + "T" + blockForm.endTime + ":00",
            );

            if (
              isNaN(startDateTime.getTime()) ||
              isNaN(endDateTime.getTime())
            ) {
              toast.error("Geçersiz tarih veya saat formatı");
              return;
            }

            startsAtISO = startDateTime.toISOString();
            endsAtISO = endDateTime.toISOString();
          }

          appointmentsToCreate.push({
            customer_id: null,
            service_id: null,
            starts_at: startsAtISO,
            ends_at: endsAtISO,
            status: "blocked",
            note: blockForm.note,
            is_all_day: isAllDayBlock,
          });

          currentDate.setDate(currentDate.getDate() + 1);
        }

        for (const appointment of appointmentsToCreate) {
          await api.post("/business/appointments", appointment);
        }

        toast.success("Zaman başarıyla engellendi!");
      }

      setShowBlockModal(false);
      setBlockForm({ date: "", startTime: "", endTime: "", note: "" });
      setIsAllDayBlock(false);
      setBlockEndDate("");
      loadAppointments();
    } catch (err) {
      console.error("Zaman engelleme hatası:", err);
      toast.error(
        err.response?.data?.message || "Zaman engellenirken hata oluştu.",
      );
    }
  };

  const handleEditService = (service) => {
    setServiceForm({
      name: service.name,
      duration: service.duration,
      price: service.price || "",
      description: service.description || "",
      critical_points: service.critical_points || "",
      process_steps: service.process_steps || "",
      is_online: service.is_online || false,
      consumed_products: service.consumed_products || [],
      assigned_staff: service.assigned_staff || [],
    });
    setEditingService(service);
    setShowServiceEditModal(true);
  };

  const handleDeleteService = (serviceId, serviceName) => {
    setDeleteModal({
      isOpen: true,
      type: "service",
      id: serviceId,
      name: serviceName,
    });
  };

  const confirmDelete = async () => {
    try {
      if (deleteModal.type === "service") {
        await api.delete(`/business/services/${deleteModal.id}`);
        toast.success("Hizmet başarıyla silindi!");
      } else if (deleteModal.type === "staff") {
        await api.delete(`/business/staff/${deleteModal.id}`);
        toast.success("Personel başarıyla silindi!");
      }
      load();
    } catch (err) {
      toast.error("Silme işlemi sırasında hata oluştu.");
    } finally {
      setDeleteModal({ isOpen: false, type: null, id: null, name: "" });
    }
  };

  const handleCancelEdit = () => {
    setEditingService(null);
    setShowServiceEditModal(false);
    setServiceForm({
      name: "",
      duration: "",
      price: "",
      description: "",
      critical_points: "",
      process_steps: "",
      is_online: false,
      consumed_products: [],
      assigned_staff: [],
    });
  };

  const handleSaveSettings = async () => {
    try {
      let currentLogoUrl = settings.logo_url;

      if (logoFile) {
        const formData = new FormData();
        formData.append("logo", logoFile);

        const logoResponse = await api.patch("/business/logo", formData);

        if (logoResponse.data.success) {
          currentLogoUrl = logoResponse.data.data.logo_url;

          setSettings((prev) => ({ ...prev, logo_url: currentLogoUrl }));
          setLogoFile(null);
          toast.success("Logo başarıyla yüklendi!");
        }
      }

      const response = await api.put("/business/settings", {
        name: settings.name,
        address: settings.address,
        theme_color: settings.theme_color,
        logo_url: currentLogoUrl,
        map_url: settings.map_url,
        about_text: settings.about_text,
        is_loyalty_enabled: settings.is_loyalty_enabled,
        bookingSettings: settings.bookingSettings,
        integrations: settings.integrations,
        whatsapp_token: settings.whatsapp_token,
        whatsapp_phone_number_id: settings.whatsapp_phone_number_id,
        auto_approve_appointments: settings.auto_approve_appointments,
      });

      if (response.data.googleAuthUrl) {
        toast("Google Calendar bağlantısı için yönlendiriliyorsunuz...");
        window.location.href = response.data.googleAuthUrl;
        return;
      }

      toast.success("Ayarlar başarıyla güncellendi!");
      load();
    } catch (error) {
      console.error("🔥 KAYIT HATASI DETAYI:", error.response?.data || error);
      toast.error("Ayarlar güncellenirken hata oluştu");
    }
  };

  const handleFileUpload = async () => {
    if (!csvFile) {
      toast.error("Lütfen bir CSV dosyası seçin.");
      return;
    }

    setIsUploadingCsv(true);
    try {
      const formData = new FormData();
      formData.append("contacts", csvFile);

      const response = await api.post("/business/upload-contacts", formData);

      if (response.data.success) {
        toast.success(`${response.data.importedCount} müşteri başarıyla içe aktarıldı!`);
        setCsvFile(null);
        load(); // Reload customers
      }
    } catch (error) {
      console.error("CSV upload error:", error);
      toast.error(error.response?.data?.message || "CSV yüklenirken bir hata oluştu.");
    } finally {
      setIsUploadingCsv(false);
    }
  };

  const loadBranches = async () => {
    try {
      setLoadingBranches(true);
      const { data } = await api.get("/business/branches");
      if (data.success) {
        setBranches(data.branches || []);
      }
    } catch (error) {
      console.error("Branches load error:", error);
      toast.error("Şubeler yüklenirken hata oluştu.");
    } finally {
      setLoadingBranches(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/business/branches", branchForm);
      if (data.success) {
        toast.success("Şube başarıyla oluşturuldu!");
        setShowBranchModal(false);
        setBranchForm({ name: "", phone: "", email: "", city: "", address: "" });
        loadBranches();
      }
    } catch (error) {
      console.error("Branch creation error:", error);
      toast.error(error.response?.data?.message || "Şube oluşturulurken hata oluştu.");
    }
  };

  const handleDeleteBranch = async () => {
    if (!selectedBranch) return;
    try {
      // Note: Delete endpoint not implemented yet, placeholder
      toast.success("Şube silme özelliği yakında eklenecek.");
      setShowDeleteBranchModal(false);
      setSelectedBranch(null);
    } catch (error) {
      console.error("Branch deletion error:", error);
      toast.error("Şube silinirken hata oluştu.");
    }
  };

  const handleSearchCustomer = async () => {
    if (!walkInPhone || walkInPhone.length < 10) {
      toast.error("Lütfen geçerli bir telefon numarası girin.");
      return;
    }
    try {
      setSearchingCustomer(true);
      const { data } = await api.get(`/business/customers?phone=${encodeURIComponent(walkInPhone)}`);
      const matchedList = Array.isArray(data) ? data : data?.customers || [];
      if (matchedList.length > 0) {
        setWalkInCustomer(matchedList[0]);
        setWalkInNewCustomer({ name: "", phone: "" });
        toast.success("Müşteri bulundu!");
      } else {
        setWalkInCustomer(null);
        setWalkInNewCustomer({ name: "", phone: walkInPhone });
        toast("Müşteri bulunamadı. Yeni müşteri kaydedilecek.");
      }
    } catch (error) {
      console.error("Customer search error:", error);
      setWalkInCustomer(null);
      setWalkInNewCustomer({ name: "", phone: walkInPhone });
      toast("Müşteri bulunamadı. Yeni müşteri kaydedilecek.");
    } finally {
      setSearchingCustomer(false);
    }
  };

  const handleCreateWalkIn = async () => {
    if (!walkInCustomer && (!walkInNewCustomer.name || !walkInNewCustomer.phone)) {
      toast.error("Lütfen müşteri bilgilerini girin.");
      return;
    }
    if (walkInServices.length === 0) {
      toast.error("Lütfen en az bir hizmet seçin.");
      return;
    }

    try {
      let customerId = walkInCustomer?._id;

      // Create new customer if not found
      if (!customerId) {
        const { data: newCustomerData } = await api.post("/business/customers", walkInNewCustomer);
        customerId = newCustomerData?._id || newCustomerData?.customer?._id;
        if (!customerId) {
          throw new Error("Müşteri oluşturulamadı.");
        }
      }

      // Create appointment for each selected service
      for (const serviceId of walkInServices) {
        const service = services.find((s) => s._id === serviceId);
        if (!service) continue;

        const now = new Date();
        const startTime = new Date(now);
        const endTime = new Date(now.getTime() + service.duration * 60000);

        await api.post("/business/appointments", {
          customer_id: customerId,
          service_id: serviceId,
          staff_id: null,
          starts_at: startTime.toISOString(),
          ends_at: endTime.toISOString(),
          status: "completed",
          note: "Hızlı müşteri (walk-in)",
        });
      }

      toast.success("Randevu başarıyla oluşturuldu!");
      setShowWalkInModal(false);
      setWalkInPhone("");
      setWalkInCustomer(null);
      setWalkInNewCustomer({ name: "", phone: "" });
      setWalkInServices([]);
      load(); // Reload appointments
    } catch (error) {
      console.error("Walk-in creation error:", error);
      toast.error(error.response?.data?.message || "Randevu oluşturulurken hata oluştu.");
    }
  };

  const handleAddExtraServices = async () => {
    if (!selectedAppointmentForExtra || extraServicesToAdd.length === 0) {
      toast.error("Lütfen en az bir hizmet seçin.");
      return;
    }

    try {
      const { data } = await api.patch(`/business/appointments/${selectedAppointmentForExtra._id}/extra-services`, {
        service_ids: extraServicesToAdd,
      });

      if (data.success) {
        toast.success("Ek hizmetler başarıyla eklendi!");
        setShowExtraServiceModal(false);
        setSelectedAppointmentForExtra(null);
        setExtraServicesToAdd([]);
        loadAppointments();
      }
    } catch (error) {
      console.error("Extra services addition error:", error);
      toast.error(error.response?.data?.message || "Ek hizmetler eklenirken hata oluştu.");
    }
  };

  const applyLogoOverlay = async (imageUrl) => {
    if (!settings?.logo_url) {
      setCompositeImageUrl(imageUrl);
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const mainImage = new Image();
      mainImage.crossOrigin = "Anonymous";
      
      const logoImage = new Image();
      logoImage.crossOrigin = "Anonymous";

      await Promise.all([
        new Promise((resolve, reject) => {
          mainImage.onload = resolve;
          mainImage.onerror = reject;
          mainImage.src = imageUrl;
        }),
        new Promise((resolve, reject) => {
          logoImage.onload = resolve;
          logoImage.onerror = reject;
          logoImage.src = settings.logo_url;
        })
      ]);

      canvas.width = mainImage.width;
      canvas.height = mainImage.height;

      ctx.drawImage(mainImage, 0, 0);

      // Draw logo in bottom-right corner
      const logoSize = Math.min(canvas.width, canvas.height) * 0.15;
      const padding = 20;
      const logoX = canvas.width - logoSize - padding;
      const logoY = canvas.height - logoSize - padding;

      ctx.drawImage(logoImage, logoX, logoY, logoSize, logoSize);

      const compositeDataUrl = canvas.toDataURL('image/png');
      setCompositeImageUrl(compositeDataUrl);
    } catch (error) {
      console.error("Logo overlay error:", error);
      setCompositeImageUrl(imageUrl);
    }
  };

  const handleBuyCredit = async () => {
    setShowTokenModal(true);
  };

  const handleBuyTokens = async (amount) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Oturum bulunamadı. Lütfen tekrar giriş yapın.");
      return;
    }

    const nxaDomain = import.meta.env.VITE_NXA_DOMAIN || "https://nxa.com.tr";
    const redirectUrl = `${nxaDomain}/sso?auth_token=${token}&redirect_to=/checkout?productId=ai_token_${amount}`;
    
    window.location.href = redirectUrl;
  };

  const handleUpgradePlan = async (plan) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Oturum bulunamadı. Lütfen tekrar giriş yapın.");
      return;
    }

    const nxaDomain = import.meta.env.VITE_NXA_DOMAIN || "https://nxa.com.tr";
    const redirectUrl = `${nxaDomain}/sso?auth_token=${token}&redirect_to=/checkout?productId=plan_${plan}`;
    
    window.location.href = redirectUrl;
  };

  const handleRedeemReward = async (e) => {
    e.preventDefault();
    try {
      await api.post("/business/redeem-reward", redeemForm);
      toast.success("Ödül başarıyla kullandırıldı ve puanlar güncellendi");
      setRedeemForm({ reward_code: "", customer_id: "" });
      load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Ödül kullanılırken hata oluştu",
      );
    }
  };

  const mostUsedServicesData = (dash?.most_used_services || []).map((item) => ({
    name: item.service,
    count: item.count,
  }));
  const appointmentTrendsData = (dash?.appointment_trend || []).map((item) => ({
    date: item._id,
    count: item.count,
  }));

  return (
    <AppLayout>
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {user?.name || "İşletme"} Paneli
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Sisteminizi ve müşterilerinizi yönetin.
          </p>
        </div>
      </div>

      {/* Canlı Yaklaşan Randevu / Rezervasyon Anımsatıcısı (Tüm Sekmelerde Aktif) */}
      <UpcomingReminderBar
        appointments={appointments}
        businessName={settings?.name || user?.name || ""}
        onOpenAppointments={() => navigate("/business/appointments")}
        onMarkArrived={async (apptId) => {
          try {
            await api.patch(`/business/appointments/${apptId}/status`, { status: "arrived" });
            toast.success("Müşteri geldi olarak işaretlendi!");
            loadAppointments();
          } catch {
            toast.error("Durum güncellenemedi.");
          }
        }}
      />

      {activeTab === "dashboard" && (
        <div className="animate-in fade-in duration-300">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div
              className="cursor-pointer hover:-translate-y-1 transition"
              onClick={() => handleTabChange("appointments")}
            >
              <Card
                title="Toplam Randevu"
                value={dash?.total_appointments || 0}
                icon={CalendarDays}
              />
            </div>
            <div
              className="cursor-pointer hover:-translate-y-1 transition"
              onClick={() => handleTabChange("appointments")}
            >
              <Card
                title="Bekleyen"
                value={dash?.statuses?.pending || 0}
                icon={Clock3}
              />
            </div>
            <Card
              title="Tamamlanan"
              value={dash?.statuses?.completed || 0}
              icon={Activity}
            />
            <div
              className="cursor-pointer hover:-translate-y-1 transition"
              onClick={() => handleTabChange("customers")}
            >
              <Card
                title="Müşteri Elde Tutma"
                value={`%${dash?.customer_retention_rate || 0}`}
                icon={Users}
              />
            </div>
          </div>

          <div className="card w-full mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-700 mb-1">
                  Randevu Sayfası Linki
                </h3>
                <p className="text-sm text-slate-500">
                  Müşterilerinize bu linki göndererek randevu alabilirler
                </p>
              </div>
              <button
                onClick={async () => {
                  try {
                    if (!dash?.slug) {
                      toast.error(
                        "İşletmenizin özel adresi (slug) henüz tanımlanmamış. Lütfen ayarlarınızı kontrol edin.",
                      );
                      return;
                    }
                    const link = `${window.location.origin}/${dash.slug}`;
                    await navigator.clipboard.writeText(link);
                    toast.success("Bağlantı kopyalandı: " + link);
                  } catch (err) {
                    toast.error("Bağlantı kopyalanamadı.");
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4" />
                Bağlantıyı Kopyala
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            <div className="card w-full" style={{ minHeight: "340px" }}>
              <h3 className="mb-4 font-semibold text-slate-700">
                Randevu Trendi (Son 30 Gün)
              </h3>
              {appointmentTrendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={appointmentTrendsData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "8px", border: "none" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                  Yeterli trend verisi yok.
                </div>
              )}
            </div>

            <div className="card w-full" style={{ minHeight: "340px" }}>
              <h3 className="mb-4 font-semibold text-slate-700">
                En Çok Kullanılan Servisler
              </h3>
              {mostUsedServicesData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={mostUsedServicesData}
                    layout="vertical"
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis type="number" axisLine={false} tickLine={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={100}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f1f5f9" }}
                      contentStyle={{ borderRadius: "8px", border: "none" }}
                    />
                    <Bar
                      dataKey="count"
                      fill="#3b82f6"
                      radius={[0, 4, 4, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                  Henüz servis kullanımı yok.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "services" && settings.business_type === "reservation" && (
        <div className="card py-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            Bu işletme Rezervasyon (Masa &amp; Alan) modunda çalışmaktadır.
          </p>
          <p className="text-sm text-slate-500">
            Hizmetler bölümü yalnızca Randevu veya Hibrit işletmeler için aktiftir.
          </p>
          <button type="button" onClick={() => navigate("/business/tables")} className="btn-primary text-sm">
            Masa &amp; Alanlara Git
          </button>
        </div>
      )}

      {activeTab === "services" && settings.business_type !== "reservation" && (
        <div className="animate-in fade-in duration-300">
          <div className="card flex flex-col mb-6 relative">
            <h3 className="mb-4 font-semibold text-slate-700">
              Servisler (Hizmetler)
            </h3>
            <form
              key={editingStaff?._id || "new-staff"}
              className="mb-4 flex flex-col gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setIsSubmittingService(true);
                const f = new FormData(e.currentTarget);
                try {
                  const serviceData = {
                    name: f.get("name"),
                    duration: Number(f.get("duration")),
                    price: f.get("price") ? Number(f.get("price")) : null,
                    description: f.get("description") || "",
                    critical_points: f.get("critical_points") || "",
                    process_steps: f.get("process_steps") || "",
                    is_online: f.get("is_online") === "true",
                    consumed_products: newServiceConsumedProducts,
                    assigned_staff: newServiceAssignedStaff,
                  };

                  await api.post("/business/services", serviceData);
                  toast.success("Servis başarıyla eklendi!");
                  e.currentTarget?.reset();
                  setNewServiceConsumedProducts([]);
                  setNewServiceAssignedStaff([]);
                  load();
                } catch (err) {
                  console.error("Hata:", err);
                  toast.error(
                    err.response?.data?.message ||
                      "Servis eklenirken hata oluştu.",
                  );
                } finally {
                  setIsSubmittingService(false);
                }
              }}
            >
              <div className="flex gap-2">
                <input
                  name="name"
                  placeholder="Servis adı"
                  className="input flex-1"
                  required
                />
                <input
                  name="duration"
                  placeholder="Süre (Dk)"
                  type="number"
                  className="input w-24"
                  required
                />
                <input
                  name="price"
                  placeholder="Fiyat (TL)"
                  type="number"
                  className="input w-28"
                />
                <button
                  type="submit"
                  className="btn-primary whitespace-nowrap px-4"
                  disabled={isSubmittingService}
                >
                  {isSubmittingService ? "İşleniyor..." : "Ekle"}
                </button>
              </div>
              <textarea
                name="description"
                placeholder="Hizmet Açıklaması (opsiyonel)"
                className="input w-full h-20 resize-none"
              />
              <textarea
                name="critical_points"
                placeholder="Kritik Noktalar (opsiyonel)"
                className="input w-full h-20 resize-none"
              />
              <textarea
                name="process_steps"
                placeholder="İşlem Süreçleri (opsiyonel)"
                className="input w-full h-20 resize-none"
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tüketilen Ürünler
                </label>
                <div className="space-y-2">
                  {newServiceConsumedProducts.map((item, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <select
                        value={item.product_id}
                        onChange={(e) => {
                          const newProducts = [...newServiceConsumedProducts];
                          newProducts[index].product_id = e.target.value;
                          setNewServiceConsumedProducts(newProducts);
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Ürün seçin</option>
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name} (Stok: {product.stock} {product.unit})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const newProducts = [...newServiceConsumedProducts];
                          newProducts[index].quantity = parseInt(e.target.value);
                          setNewServiceConsumedProducts(newProducts);
                        }}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min="1"
                        placeholder="Miktar"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newProducts = newServiceConsumedProducts.filter((_, i) => i !== index);
                          setNewServiceConsumedProducts(newProducts);
                        }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setNewServiceConsumedProducts([...newServiceConsumedProducts, { product_id: "", quantity: 1 }]);
                    }}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Ürün Ekle
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Bu Hizmeti Verebilecek Personeller
                </label>
                <div className="space-y-2">
                  {staff.map((staffMember) => (
                    <label key={staffMember._id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newServiceAssignedStaff.includes(staffMember._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewServiceAssignedStaff([...newServiceAssignedStaff, staffMember._id]);
                          } else {
                            setNewServiceAssignedStaff(newServiceAssignedStaff.filter(id => id !== staffMember._id));
                          }
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-slate-700">{staffMember.name}</span>
                    </label>
                  ))}
                  {staff.length === 0 && (
                    <p className="text-sm text-slate-500 italic">Henüz personel eklenmemiş</p>
                  )}
                </div>
              </div>
              {(() => {
                const canUseOnline =
                  dash?.plan === "full" ||
                  dash?.plan === "online" ||
                  dash?.plan === "enterprise" ||
                  dash?.extraFeatures?.onlineUnlocked;
                return (
                  <div
                    className={`flex items-center gap-3 p-4 rounded-lg border ${canUseOnline ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200" : "bg-slate-50 border-slate-200 opacity-60"}`}
                  >
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        name="is_online"
                        type="checkbox"
                        value="true"
                        className="sr-only peer"
                        disabled={!canUseOnline}
                      />
                      <div
                        className={`w-11 h-6 ${canUseOnline ? "bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300" : "bg-slate-300"} rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${canUseOnline ? "peer-checked:bg-indigo-600" : "peer-checked:bg-slate-400"}`}
                      ></div>
                    </label>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800 flex items-center gap-2">
                        🌐 Online Görüşme (Google Meet)
                        {!canUseOnline && (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                            🔒 Premium
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-slate-600">
                        Bu hizmet seçildiğinde müşteriye otomatik Google Meet
                        linki gönderilir.
                      </p>
                    </div>
                    {!canUseOnline && (
                      <button
                        type="button"
                        onClick={() => handleUpgradePlan('online')}
                        className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold rounded-lg shadow-md transition-all"
                      >
                        Paketi Yükselt
                      </button>
                    )}
                  </div>
                );
              })()}
            </form>
            <div className="space-y-2 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar mb-6">
              {!Array.isArray(services) || services.length === 0 ? (
                <p className="text-sm text-slate-500 py-2">
                  Henüz servis eklenmemiş.
                </p>
              ) : null}
              {Array.isArray(services) &&
                services.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-sm"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-slate-800">
                        {s.name}
                      </span>
                      <div className="flex gap-2 mt-1">
                        <span className="badge bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {s.duration} Dk
                        </span>
                        {s.price && (
                          <span className="badge bg-green-50 text-green-700 border border-green-100">
                            {s.price} TL
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEditService(s)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(s._id, s.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "staff" && (
        <div className="animate-in fade-in duration-300">
          <div className="card flex flex-col mb-6 relative">
            <h3 className="mb-4 font-semibold text-slate-700">
              Personeller ve Bayiler
            </h3>
            <form
              key={editingStaff?._id || "new-staff"}
              className="mb-4 flex flex-col gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (isSubmittingStaff) return;
                
                setIsSubmittingStaff(true);
                const f = new FormData(e.currentTarget);
                try {
                  // Build working hours array
                  const working_hours = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => ({
                    day,
                    start_time: f.get(`working_hours_${day}_start`) || "09:00",
                    end_time: f.get(`working_hours_${day}_end`) || "17:00",
                    is_working: f.get(`working_hours_${day}_is_working`) === "on",
                  }));

                  const staffData = {
                    name: f.get("name"),
                    role: f.get("role"),
                    phone: f.get("phone") || null,
                    email: f.get("email") || null,
                    password: f.get("password") || undefined,
                    working_hours,
                  };

                  if (editingStaff) {
                    await api.put(
                      `/business/staff/${editingStaff._id}`,
                      staffData,
                    );
                    setEditingStaff(null);
                    toast.success("Personel başarıyla güncellendi!");
                  } else {
                    await api.post("/business/staff", staffData);
                    toast.success("Personel başarıyla eklendi!");
                  }
                  e.currentTarget.reset();
                  load();
                } catch (err) {
                  console.error("Hata:", err);
                  toast.error(
                    err.response?.data?.message ||
                      (editingStaff
                        ? "Personel güncellenirken hata oluştu."
                        : "Personel eklenirken hata oluştu."),
                  );
                } finally {
                  setIsSubmittingStaff(false);
                }
              }}
            >
              <div className="flex gap-2 flex-wrap">
                <input
                  name="name"
                  placeholder="Ad Soyad"
                  className="input flex-1 min-w-[150px]"
                  required
                  defaultValue={editingStaff?.name}
                />
                <select
                  name="role"
                  className="input w-32"
                  required
                  defaultValue={editingStaff?.role}
                >
                  <option value="staff">Personel</option>
                  <option value="cashier">Kasa (Cashier)</option>
                  <option value="dealer">Bayi</option>
                </select>
                <input
                  name="phone"
                  placeholder="Telefon"
                  className="input w-36"
                  defaultValue={editingStaff?.phone}
                />
                <input
                  name="email"
                  placeholder="E-posta"
                  type="email"
                  className="input flex-1 min-w-[200px]"
                  defaultValue={editingStaff?.email}
                />
                <input
                  name="password"
                  placeholder="Şifre"
                  type="password"
                  className="input w-32"
                  defaultValue={editingStaff ? "" : undefined}
                />
                <button
                  type="submit"
                  className="btn-primary whitespace-nowrap px-4"
                >
                  {editingStaff ? "Güncelle" : "Ekle"}
                </button>
                {editingStaff && (
                  <button
                    type="button"
                    onClick={() => setEditingStaff(null)}
                    className="btn-secondary whitespace-nowrap px-4"
                  >
                    İptal
                  </button>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Çalışma Saatleri
                </label>
                <div className="space-y-2">
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                    <div key={day} className="flex gap-2 items-center">
                      <span className="w-24 text-sm text-slate-600">
                        {day === "Monday" ? "Pazartesi" :
                         day === "Tuesday" ? "Salı" :
                         day === "Wednesday" ? "Çarşamba" :
                         day === "Thursday" ? "Perşembe" :
                         day === "Friday" ? "Cuma" :
                         day === "Saturday" ? "Cumartesi" : "Pazar"}
                      </span>
                      <input
                        type="time"
                        name={`working_hours_${day}_start`}
                        className="input w-32"
                        defaultValue={editingStaff?.working_hours?.find(wh => wh.day === day)?.start_time || "09:00"}
                      />
                      <span className="text-slate-500">-</span>
                      <input
                        type="time"
                        name={`working_hours_${day}_end`}
                        className="input w-32"
                        defaultValue={editingStaff?.working_hours?.find(wh => wh.day === day)?.end_time || "17:00"}
                      />
                      <label className="flex items-center gap-1 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          name={`working_hours_${day}_is_working`}
                          defaultChecked={editingStaff?.working_hours?.find(wh => wh.day === day)?.is_working !== false}
                          className="rounded"
                        />
                        Çalışıyor
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </form>
            <div className="card mb-6">
              <h4 className="font-semibold text-slate-700 mb-4">Personel Performansı</h4>
              <button
                onClick={async () => {
                  try {
                    const response = await api.get("/business/staff/performance");
                    setStaffPerformance(response.data);
                  } catch (error) {
                    console.error("Performans verisi yüklenirken hata:", error);
                    toast.error("Performans verisi yüklenemedi");
                  }
                }}
                className="btn-primary mb-4"
              >
                Performansı Yükle
              </button>
              {staffPerformance.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-2 px-3">Personel</th>
                        <th className="text-right py-2 px-3">Tamamlanan Randevular</th>
                        <th className="text-right py-2 px-3">Toplam Gelir (TL)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffPerformance.map((p) => (
                        <tr key={p._id} className="border-b border-slate-100">
                          <td className="py-2 px-3">
                            <div className="font-medium">{p.staff_name}</div>
                            <div className="text-slate-500 text-xs">{p.staff_email}</div>
                          </td>
                          <td className="text-right py-2 px-3">{p.total_appointments}</td>
                          <td className="text-right py-2 px-3 font-medium text-green-600">
                            ₺{p.total_revenue?.toFixed(2) || "0.00"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Performans verisi yüklenmek için butona tıklayın.</p>
              )}
            </div>
            <div className="space-y-2 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar mb-6">
              {!Array.isArray(staff) || staff.length === 0 ? (
                <p className="text-sm text-slate-500 py-2">
                  Henüz personel/bayi eklenmemiş.
                </p>
              ) : null}
              {Array.isArray(staff) &&
                staff.map((s) => (
                  <div
                    key={s._id}
                    className={`flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-sm ${!s.is_active ? "opacity-60" : ""}`}
                  >
                    <div className="flex-1">
                      <span className="font-medium text-slate-800">
                        {s.name}
                      </span>
                      <div className="flex gap-2 mt-1">
                        <span
                          className={`badge ${s.role === "dealer" ? "bg-purple-50 text-purple-700 border border-purple-100" : "bg-indigo-50 text-indigo-700 border border-indigo-100"}`}
                        >
                          {s.role === "dealer" ? "Bayi" : "Personel"}
                        </span>
                        {s.phone && (
                          <span className="badge bg-slate-100 text-slate-600 border border-slate-200">
                            {s.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => setEditingStaff(s)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeleteModal({
                            isOpen: true,
                            type: "staff",
                            id: s._id,
                            name: s.name,
                          })
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "customers" && (
        <div className="animate-in fade-in duration-300">
          {selectedCustomer ? (
            <div className="space-y-6">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Müşteri Listesine Dön
              </button>

              <div className="card border-2 border-indigo-50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl">
                      {selectedCustomer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                        {selectedCustomer.name}
                      </h2>
                      <div className="mt-1.5">
                        <PhoneCallLink phone={selectedCustomer.phone} size="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-center min-w-[150px]">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
                      Sadakat Puanı
                    </p>
                    <div className="flex items-center justify-center gap-1 text-2xl font-bold text-amber-600">
                      {selectedCustomer.loyalty_points || 0}{" "}
                      <span className="text-lg">{loyaltySettings.symbol}</span>
                    </div>
                    <p className="text-xs text-amber-600 mt-1">
                      {loyaltySettings.threshold ||
                        settings.bookingSettings?.reward_threshold ||
                        10}{" "}
                      puanda 1 ücretsiz hizmet!
                    </p>
                  </div>
                </div>

                <h3 className="font-semibold text-slate-700 mb-3 border-b border-slate-100 pb-2">
                  Geçmiş Randevu Hareketleri
                </h3>
                <div className="space-y-2">
                  {appointments.filter(
                    (a) => a.customer_id?._id === selectedCustomer._id,
                  ).length === 0 ? (
                    <p className="text-sm text-slate-500 py-4 text-center">
                      Bu müşteriye ait henüz bir randevu kaydı bulunmuyor.
                    </p>
                  ) : (
                    appointments
                      .filter(
                        (a) => a.customer_id?._id === selectedCustomer._id,
                      )
                      .map((a) => (
                        <div
                          key={a._id}
                          className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm"
                        >
                          <div>
                            <p className="font-medium text-slate-800">
                              {a.service_id?.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {new Date(a.starts_at).toLocaleString("tr-TR")}
                            </p>
                          </div>
                          <span
                            className={`badge ${statusClasses[a.status] || "bg-slate-200 text-slate-700"}`}
                          >
                            {a.status === "completed"
                              ? "Tamamlandı"
                              : a.status === "no_show"
                                ? "Gelmedi"
                                : a.status === "arrived"
                                  ? "Kodu Onaylandı"
                                  : "Bekliyor"}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="card bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
                <div className="flex items-center gap-2 mb-4">
                  <Gift className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-semibold text-emerald-900">
                    Ödül Kodu Kullan (Redeem Reward)
                  </h3>
                </div>
                <form
                  className="flex flex-wrap items-end gap-4"
                  onSubmit={handleRedeemReward}
                >
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs font-medium text-emerald-800 mb-1">
                      Ödül Kodu
                    </label>
                    <input
                      type="text"
                      placeholder="NXA-1234"
                      className="input bg-white border-emerald-200"
                      value={redeemForm.reward_code}
                      onChange={(e) =>
                        setRedeemForm({
                          ...redeemForm,
                          reward_code: e.target.value.toUpperCase(),
                        })
                      }
                      required
                    />
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs font-medium text-emerald-800 mb-1">
                      Müşteri Seçin
                    </label>
                    <select
                      className="input bg-white border-emerald-200"
                      value={redeemForm.customer_id}
                      onChange={(e) =>
                        setRedeemForm({
                          ...redeemForm,
                          customer_id: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Müşteri seçin...</option>
                      {customers.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name} - {c.phone} ({c.loyalty_points || 0} puan)
                        </option>
                      ))}
                    </select>
                  </div>
                  <button className="btn bg-emerald-500 hover:bg-emerald-600 text-white py-2">
                    Onayla
                  </button>
                </form>
              </div>

              <div className="card bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-5 h-5 text-amber-600" />
                  <h3 className="font-semibold text-amber-900">
                    Sadakat Sistemi Ayarları
                  </h3>
                </div>
                <form
                  className="flex flex-wrap items-end gap-4"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.post("/business/loyalty/settings", {
                        reward_threshold: loyaltySettings.threshold,
                        loyalty_symbol: loyaltySettings.symbol,
                      });
                      toast.success("Sadakat ayarları kaydedildi!");
                    } catch (err) {
                      toast.error("Ayarlar kaydedilemedi.");
                    }
                  }}
                >
                  <div>
                    <label className="block text-xs font-medium text-amber-800 mb-1">
                      Sembol Seçimi
                    </label>
                    <select
                      className="input bg-white border-amber-200"
                      value={loyaltySettings.symbol}
                      onChange={(e) =>
                        setLoyaltySettings({
                          ...loyaltySettings,
                          symbol: e.target.value,
                        })
                      }
                    >
                      <option value="⭐">⭐ Yıldız</option>
                      <option value="☕">☕ Kahve</option>
                      <option value="💎">💎 Elmas</option>
                      <option value="✂️">✂️ Makas</option>
                      <option value="🎁">🎁 Hediye</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-800 mb-1">
                      Hedef Puan (Kaçta Ücretsiz?)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      className="input bg-white border-amber-200 w-24"
                      value={loyaltySettings.threshold}
                      onChange={(e) =>
                        setLoyaltySettings({
                          ...loyaltySettings,
                          threshold: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <button className="btn bg-amber-500 hover:bg-amber-600 text-white py-2">
                    Ayarları Kaydet
                  </button>
                </form>
              </div>

              <div className="card">
                <h3 className="mb-4 font-semibold text-slate-700">
                  Müşteri Rehberi & Portfolyolar
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {customers.length === 0 ? (
                    <div className="col-span-full text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <p className="text-sm text-slate-500">
                        Sistemde müşteri bulunmuyor.
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Randevular sekmesinden yeni müşteri ekleyebilirsiniz.
                      </p>
                    </div>
                  ) : null}

                  {Array.isArray(customers) &&
                    customers.map((c) => (
                      <div
                        key={c._id}
                        className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-md"
                        onClick={() => setSelectedCustomer(c)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-white">
                              {c.name}
                            </p>
                            <div className="mt-1 mb-1.5">
                              <PhoneCallLink phone={c.phone} size="xs" />
                            </div>
                            <div className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300 inline-flex px-2 py-0.5 rounded-full">
                              {c.loyalty_points || 0} {loyaltySettings.symbol}{" "}
                              Puan
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "appointments" && (
        <div className="animate-in fade-in duration-300">
          <div className="card mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full">
                <input
                  type="text"
                  placeholder="Müşteri adı veya hizmet ara..."
                  className="input w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full md:w-48">
                <select
                  className="input w-full"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Tüm Durumlar</option>
                  <option value="pending">Bekleyenler</option>
                  <option value="approved">Onaylananlar</option>
                  <option value="completed">Tamamlananlar</option>
                  <option value="cancelled">İptal Edilenler</option>
                </select>
              </div>
              <button
                onClick={() => navigate("/business/quick-booking")}
                className="btn-primary whitespace-nowrap px-6"
              >
                Hızlı Randevu Oluştur
              </button>
              <button
                onClick={() => setShowWalkInModal(true)}
                className="btn-success whitespace-nowrap px-6"
              >
                Hızlı Müşteri Geldi
              </button>
              <button
                onClick={() => setShowBlockModal(true)}
                className="btn-dark whitespace-nowrap px-6"
              >
                Zamanı Kapat
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <div className="card">
                <h3 className="mb-4 font-semibold text-slate-700">Takvim</h3>
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  className="w-full"
                  tileClassName={({ date, view }) =>
                    view === "month" &&
                    selectedDate &&
                    date.toDateString() === selectedDate.toDateString()
                      ? "bg-indigo-600 text-white rounded-lg"
                      : ""
                  }
                />
                <button
                  onClick={() => setSelectedDate(null)}
                  className="w-full mt-4 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium"
                >
                  Tüm Zamanların Randevularını Gör
                </button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-700">
                      {selectedDate
                        ? `${selectedDate.toLocaleDateString("tr-TR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })} Randevuları`
                        : "Tüm Randevular & Rezervasyonlar"}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {appointments.length} kayıt
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRecurringModal(true)}
                    className="btn-primary text-xs py-2 px-3.5 min-h-9 gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Düzenli Randevu Oluştur</span>
                  </button>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[700px] pr-2 custom-scrollbar">
                  {!Array.isArray(appointments) || appointments.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg">
                      Randevu bulunmuyor.
                    </p>
                  ) : null}

                  {Array.isArray(appointments) &&
                    appointments.map((a) => (
                      <div
                        key={a._id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 transition ${
                          a.status === "blocked"
                            ? "bg-slate-100 border-slate-300 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#e5e7eb_10px,#e5e7eb_20px)]"
                            : "bg-white border-slate-200 hover:border-indigo-200"
                        }`}
                      >
                        <div className="flex-1">
                          {a.status === "blocked" ? (
                            <>
                              <p className="font-bold text-slate-700 text-base">
                                🚫 {a.note || "Engellenmiş Zaman"}
                              </p>
                              <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5 font-medium">
                                <Clock3 className="w-4 h-4 text-slate-500" />
                                {new Date(a.starts_at).toLocaleString("tr-TR", {
                                  day: "2-digit",
                                  month: "long",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                                <span className="text-slate-400">|</span>
                                <span className="text-slate-600">
                                  {new Date(a.ends_at).toLocaleTimeString(
                                    "tr-TR",
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )}
                                </span>
                              </p>
                            </>
                          ) : (
                            <>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-slate-800 dark:text-white text-base">
                                  {a.customer_id?.name || "Bilinmeyen Müşteri"}
                                </p>
                                {(() => {
                                  const rem =
                                    ["pending", "approved", "confirmed"].includes(a.status)
                                      ? formatRemainingBadge(a.starts_at, Date.now())
                                      : null;
                                  if (!rem) return null;
                                  return (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                        rem.urgent
                                          ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 animate-pulse"
                                          : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                                      }`}
                                    >
                                      ⏳ {rem.text}
                                    </span>
                                  );
                                })()}
                              </div>
                              {(a.customer_phone || a.customer_id?.phone) && (
                                <div className="mt-1">
                                  <PhoneCallLink
                                    phone={a.customer_phone || a.customer_id?.phone}
                                    size="xs"
                                    whatsappMessage={`Merhaba ${a.customer_id?.name || ""}, ${new Date(a.starts_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} saatindeki kaydınızla ilgili iletişime geçiyoruz.`}
                                  />
                                </div>
                              )}
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 flex flex-wrap items-center gap-1.5 font-medium">
                                <Clock3 className="w-4 h-4 text-slate-400" />
                                {new Date(a.starts_at).toLocaleString("tr-TR", {
                                  day: "2-digit",
                                  month: "long",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                                {a.service_id?.name && (
                                  <>
                                    <span className="text-slate-300">|</span>
                                    <span className="text-indigo-600 dark:text-indigo-400">
                                      {a.service_id.name}
                                    </span>
                                  </>
                                )}
                                {a.table_name && (
                                  <>
                                    <span className="text-slate-300">|</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                      🍽️ {a.table_name}
                                      {a.guest_count ? ` (${a.guest_count} Kişi)` : ""}
                                    </span>
                                  </>
                                )}
                              </p>
                            </>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {a.status !== "blocked" && (
                            <>
                              <select
                                value={a.staff_id || ""}
                                onChange={async (e) => {
                                  try {
                                    await api.patch(
                                      `/business/appointments/${a._id}`,
                                      {
                                        staff_id: e.target.value || null,
                                      },
                                    );
                                    loadAppointments();
                                  } catch (err) {
                                    alert("Personel atanırken hata oluştu.");
                                  }
                                }}
                                className="input text-sm py-1.5 px-3 w-40"
                              >
                                <option value="">Personel Seç</option>
                                {staff.filter(s => s.role === 'staff').map((s) => (
                                  <option key={s._id} value={s._id}>
                                    {s.name}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => {
                                  const dt = new Date(a.starts_at);
                                  const dStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
                                  const tStr = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
                                  setRescheduleTarget(a);
                                  setRescheduleForm({ date: dStr, time: tStr });
                                }}
                                className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg text-sm font-medium transition-colors"
                              >
                                Ertele
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedAppointmentForExtra(a);
                                  setExtraServicesToAdd([]);
                                  setShowExtraServiceModal(true);
                                }}
                                className="px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition-colors"
                              >
                                + Ek Hizmet
                              </button>
                            </>
                          )}
                          <select
                            value={a.status}
                            onChange={async (e) => {
                              try {
                                await api.patch(
                                  `/business/appointments/${a._id}/status`,
                                  {
                                    status: e.target.value,
                                  },
                                );
                                loadAppointments();
                              } catch (err) {
                                alert("Durum güncellenirken hata oluştu.");
                              }
                            }}
                            className="input text-sm py-1.5 px-3 w-32"
                          >
                            <option value="pending">Beklemede</option>
                            <option value="approved">Onaylandı</option>
                            <option value="completed">Tamamlandı</option>
                            <option value="cancelled">İptal</option>
                            <option value="blocked">Kapalı</option>
                          </select>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showBlockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-4">
                Zaman Yönetimi
              </h3>

              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setBlockTab("weekly")}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                    blockTab === "weekly"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Haftalık Çalışma Saatleri
                </button>
                <button
                  onClick={() => setBlockTab("custom")}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                    blockTab === "custom"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Özel Tarih/Saat Kapat
                </button>
              </div>

              {blockTab === "weekly" && (
                <form onSubmit={handleBlockTime} className="space-y-4">
                  {Object.entries(workingHours).map(([day, hours]) => (
                    <div
                      key={day}
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg"
                    >
                      <div className="w-32 font-medium text-slate-700 capitalize">
                        {day === "monday" && "Pazartesi"}
                        {day === "tuesday" && "Salı"}
                        {day === "wednesday" && "Çarşamba"}
                        {day === "thursday" && "Perşembe"}
                        {day === "friday" && "Cuma"}
                        {day === "saturday" && "Cumartesi"}
                        {day === "sunday" && "Pazar"}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          className="input text-sm w-28"
                          value={hours.open}
                          onChange={(e) =>
                            setWorkingHours({
                              ...workingHours,
                              [day]: { ...hours, open: e.target.value },
                            })
                          }
                          disabled={hours.isClosed}
                        />
                        <span className="text-slate-400">-</span>
                        <input
                          type="time"
                          className="input text-sm w-28"
                          value={hours.close}
                          onChange={(e) =>
                            setWorkingHours({
                              ...workingHours,
                              [day]: { ...hours, close: e.target.value },
                            })
                          }
                          disabled={hours.isClosed}
                        />
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hours.isClosed}
                          onChange={(e) =>
                            setWorkingHours({
                              ...workingHours,
                              [day]: { ...hours, isClosed: e.target.checked },
                            })
                          }
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-slate-600">Kapalı</span>
                      </label>
                    </div>
                  ))}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowBlockModal(false);
                        setBlockTab("custom");
                      }}
                      className="flex-1 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                    >
                      İptal
                    </button>
                    <button type="submit" className="flex-1 btn-primary">
                      Çalışma Saatlerini Kaydet
                    </button>
                  </div>
                </form>
              )}

              {blockTab === "custom" && (
                <form onSubmit={handleBlockTime} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Başlangıç Tarihi
                    </label>
                    <input
                      type="date"
                      className="input w-full"
                      value={blockForm.date}
                      onChange={(e) =>
                        setBlockForm({ ...blockForm, date: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Bitiş Tarihi
                    </label>
                    <input
                      type="date"
                      className="input w-full"
                      value={blockEndDate}
                      onChange={(e) => setBlockEndDate(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isAllDay"
                      checked={isAllDayBlock}
                      onChange={(e) => setIsAllDayBlock(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label
                      htmlFor="isAllDay"
                      className="text-sm text-slate-600"
                    >
                      Tüm Gün Komple Kapat
                    </label>
                  </div>
                  {!isAllDayBlock && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Başlangıç Saati
                        </label>
                        <input
                          type="time"
                          className="input w-full"
                          value={blockForm.startTime}
                          onChange={(e) =>
                            setBlockForm({
                              ...blockForm,
                              startTime: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Bitiş Saati
                        </label>
                        <input
                          type="time"
                          className="input w-full"
                          value={blockForm.endTime}
                          onChange={(e) =>
                            setBlockForm({
                              ...blockForm,
                              endTime: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Engelleme Nedeni
                    </label>
                    <input
                      type="text"
                      className="input w-full"
                      placeholder="Örn: Kişisel iş, Öğle arası uzadı"
                      value={blockForm.note}
                      onChange={(e) =>
                        setBlockForm({ ...blockForm, note: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowBlockModal(false);
                        setBlockForm({
                          date: "",
                          startTime: "",
                          endTime: "",
                          note: "",
                        });
                        setIsAllDayBlock(false);
                        setBlockEndDate("");
                      }}
                      className="flex-1 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                    >
                      İptal
                    </button>
                    <button type="submit" className="flex-1 btn-dark">
                      Zamanı Kapat
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "tables" && settings.business_type && settings.business_type !== "appointment" && (
        <TablesManager />
      )}
      {activeTab === "tables" && (!settings.business_type || settings.business_type === "appointment") && (
        <div className="card py-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            Bu işletme yalnızca Randevu modunda çalışmaktadır.
          </p>
          <p className="text-sm text-slate-500">
            Masa &amp; Alan rezervasyon bölümü yalnızca Rezervasyon veya Hibrit işletmeler için aktiftir.
          </p>
          <button type="button" onClick={() => navigate("/business/appointments")} className="btn-primary text-sm">
            Randevulara Git
          </button>
        </div>
      )}
      {activeTab === "finance" && <FinanceComponent />}
      {activeTab === "cari" && <CariComponent />}
      {activeTab === "inventory" && <InventoryPage />}
      {activeTab === "branches" && (
        <div className="animate-in fade-in duration-300">
          <div className="p-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">Şubelerim</h1>
                <p className="text-slate-600">Enterprise paketi ile çoklu şube yönetimi</p>
              </div>
              <button
                onClick={() => setShowBranchModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Yeni Şube Ekle
              </button>
            </div>

            {loadingBranches ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : branches.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Henüz Şube Yok</h3>
                <p className="text-slate-500 mb-6">İlk şubenizi oluşturarak çoklu şube yönetimine başlayın.</p>
                <button
                  onClick={() => setShowBranchModal(true)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  İlk Şubeyi Oluştur
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {branches.map((branch) => (
                  <div
                    key={branch.business_id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <Building2 className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBranch(branch);
                            setShowDeleteBranchModal(true);
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">{branch.name}</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-4 h-4 text-slate-400" />
                        {branch.phone}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-4 h-4 text-slate-400" />
                        {branch.email}
                      </div>
                      {branch.city && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          {branch.city}
                        </div>
                      )}
                      {branch.address && (
                        <div className="flex items-start gap-2 text-slate-600">
                          <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                          <span className="line-clamp-2">{branch.address}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-600">
                        <CalendarDays className="w-4 h-4 text-slate-400" />
                        {new Date(branch.createdAt).toLocaleDateString("tr-TR")}
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          branch.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {branch.is_active ? "Aktif" : "Pasif"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="animate-in fade-in duration-300">
          <div className="card p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">
              İşletme Ayarları
            </h2>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-600" />
                Genel Ayarlar
              </h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    İşletme Adı
                  </label>
                  <input
                    type="text"
                    value={settings.name || ""}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    İşletme Adresi
                  </label>
                  <input
                    type="text"
                    value={settings.address || ""}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className="input w-full"
                    placeholder="Mahalle, Sokak No, Şehir"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Tema Rengi
                  </label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="color"
                      value={settings.theme_color || "#3B82F6"}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          theme_color: e.target.value,
                        }))
                      }
                      className="w-16 h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={settings.theme_color || "#3B82F6"}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          theme_color: e.target.value,
                        }))
                      }
                      className="input flex-1"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Logo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files[0])}
                    className="input w-full"
                  />
                  {logoFile && (
                    <div className="mt-2">
                      <img
                        src={URL.createObjectURL(logoFile)}
                        alt="Logo Preview"
                        className="h-16 w-auto object-contain rounded border border-slate-200"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Seçilen: {logoFile.name}
                      </p>
                    </div>
                  )}
                  {!logoFile && settings.logo_url && (
                    <div className="mt-2">
                      <img
                        src={settings.logo_url}
                        alt="Current Logo"
                        className="h-16 w-auto object-contain rounded border border-slate-200"
                        onError={(e) => (e.target.style.display = "none")}
                      />
                      <p className="text-xs text-slate-500 mt-1">Mevcut logo</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Google Maps Konum Linki
                  </label>
                  <input
                    type="text"
                    value={settings.map_url || ""}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        map_url: e.target.value,
                      }))
                    }
                    className="input w-full"
                    placeholder="https://maps.google.com/?q=..."
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Müşterilerin işletmenizi haritada bulması için Google Maps
                    linki
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    İşletme Hakkında
                  </label>
                  <textarea
                    value={settings.about_text || ""}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        about_text: e.target.value,
                      }))
                    }
                    className="input w-full h-24 resize-none"
                    placeholder="İşletmeniz hakkında kısa bir açıklama yazın..."
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Müşterilerinize gösterilecek işletme açıklaması
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg border border-amber-100 mb-6 mt-6">
                <div>
                  <p className="font-bold text-amber-900">
                    Sadakat Sistemi (Loyalty)
                  </p>
                  <p className="text-sm text-amber-700">
                    Müşterilere puan ve indirim kodu (Örn: NXA-WIN) sistemini
                    aktif et
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.is_loyalty_enabled ?? true}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        is_loyalty_enabled: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                </label>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                Randevu Ayarları
              </h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Randevular Arası Boşluk (Dakika)
                  </label>
                  <input
                    type="number"
                    value={settings.bookingSettings?.bufferTime || 10}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        bookingSettings: {
                          ...prev.bookingSettings,
                          bufferTime: Number(e.target.value),
                        },
                      }))
                    }
                    className="input w-full"
                    min="0"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Randevular arası minimum bekleme süresi
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Aynı Anda Max Randevu
                  </label>
                  <input
                    type="number"
                    value={settings.bookingSettings?.maxConcurrent || 1}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        bookingSettings: {
                          ...prev.bookingSettings,
                          maxConcurrent: Number(e.target.value),
                        },
                      }))
                    }
                    className="input w-full"
                    min="1"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Aynı saatte alınabilecek max randevu sayısı
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Saat Aralığı (Dakika)
                  </label>
                  <input
                    type="number"
                    value={settings.bookingSettings?.slotInterval || 30}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        bookingSettings: {
                          ...prev.bookingSettings,
                          slotInterval: Number(e.target.value),
                        },
                      }))
                    }
                    className="input w-full"
                    min="5"
                    step="5"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Takvimde saatlerin kaçar dakika arayla bölüneceği
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    İptal Süresi (Dakika)
                  </label>
                  <input
                    type="number"
                    value={settings.bookingSettings?.cancellationBuffer || 120}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        bookingSettings: {
                          ...prev.bookingSettings,
                          cancellationBuffer: Number(e.target.value),
                        },
                      }))
                    }
                    className="input w-full"
                    min="0"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Randevu öncesi kaç dakikaya kadar iptal edilebilir
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100 mt-6">
                <div>
                  <p className="font-bold text-blue-900">
                    Otomatik Randevu Onayı
                  </p>
                  <p className="text-sm text-blue-700">
                    Müşteriler web üzerinden randevu aldığında otomatik olarak
                    onaylanır. Kapatırsanız randevular 'Bekliyor' statüsünde
                    düşer ve manuel onaylamanız gerekir.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.auto_approve_appointments ?? true}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        auto_approve_appointments: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-blue-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Entegrasyon Ayarları
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">
                      WhatsApp Entegrasyonu
                    </p>
                    <p className="text-sm text-slate-600">
                      Müşterilere WhatsApp üzerinden bildirim gönder
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.integrations?.whatsappEnabled ?? true}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          integrations: {
                            ...prev.integrations,
                            whatsappEnabled: e.target.checked,
                          },
                        }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                  </label>
                </div>

                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <span className="text-green-600">📱</span>
                    WhatsApp Cloud API Entegrasyonu
                  </h4>
                  <p className="text-sm text-slate-600 mb-4">
                    Kendi WhatsApp Business API bilgilerinizi girerek
                    müşterilere bildirim gönderin.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        WhatsApp Access Token
                      </label>
                      <input
                        type="text"
                        value={settings.whatsapp_token || ""}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            whatsapp_token: e.target.value,
                          }))
                        }
                        placeholder="EAAcZAfbnnF0YBR..."
                        className="input w-full"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Meta Developers'dan aldığınız Access Token
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        WhatsApp Phone Number ID
                      </label>
                      <input
                        type="text"
                        value={settings.whatsapp_phone_number_id || ""}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            whatsapp_phone_number_id: e.target.value,
                          }))
                        }
                        placeholder="1120300507841864"
                        className="input w-full"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        WhatsApp Business Phone Number ID
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <Globe className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">
                          Google Takvim & Meet
                        </p>
                        <p className="text-sm text-slate-600">
                          Otomatik Google Meet linki oluşturma
                        </p>
                      </div>
                    </div>
                  </div>

                  {dash?.google_calendar_tokens ? (
                    <div className="bg-white rounded-lg p-3 border border-green-200">
                      <div className="flex items-center gap-2 text-green-700">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-semibold">
                          ✅ Google Hesabınız Bağlı
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        Sistem otomatik olarak Google Meet linkleri oluşturacak
                        ve müşterilerinize gönderecek.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const bizId =
                          user?.business_id || user?._id || dash?._id;
                        if (!bizId) {
                          toast.error(
                            "İşletme kimliği yüklenemedi, lütfen sayfayı yenileyin.",
                          );
                          return;
                        }
                        window.location.href = `${import.meta.env.VITE_API_URL}/calendar/auth?businessId=${bizId}`;
                      }}
                      className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <Globe className="w-5 h-5" />
                      Google Hesabını Bağla
                    </button>
                  )}

                  <div className="mt-3 p-3 bg-blue-100/50 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-800 flex items-start gap-2">
                      <span className="text-sm">💡</span>
                      <span>
                        Standart takvim senkronizasyonu tüm paketlerde açıktır.
                        Otomatik Google Meet linki oluşturma özelliği ise Online
                        ve Full paketlere özeldir.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">Apple Calendar</p>
                    <p className="text-sm text-slate-600">
                      Randevuları Apple Calendar ile senkronize et
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.integrations?.appleCalendar ?? false}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          integrations: {
                            ...prev.integrations,
                            appleCalendar: e.target.checked,
                          },
                        }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Müşteri Rehberi İçe Aktar
              </h3>
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200">
                <p className="text-sm text-slate-700 mb-4">
                  Müşterilerinizi toplu mesaj listesine eklemek için İsim ve Telefon numarası içeren bir CSV dosyası yükleyin.
                </p>
                <div className="space-y-3">
                  <div>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => setCsvFile(e.target.files[0])}
                      className="w-full px-3 py-2 border border-emerald-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                    />
                    {csvFile && (
                      <p className="text-xs text-slate-600 mt-1">
                        Seçilen: {csvFile.name}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={handleFileUpload}
                    disabled={!csvFile || isUploadingCsv}
                    className="w-full px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md"
                  >
                    {isUploadingCsv ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        İçe Aktarılıyor...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        CSV İçe Aktar
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-3 p-3 bg-emerald-100/50 rounded-lg border border-emerald-200">
                  <p className="text-xs text-emerald-800 flex items-start gap-2">
                    <span className="text-sm">📋</span>
                    <span>
                      CSV dosyası şu sütunları içermelidir: Name (İsim) ve Phone (Telefon). Örnek format: "Ahmet Yılmaz,05551234567"
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                Takvim Senkronizasyonu
              </h3>
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <p className="text-sm text-slate-700 mb-3">
                  İşletmenizin tüm randevularını Apple Calendar, Google Calendar
                  veya Outlook ile senkronize etmek için bu linki kullanın.
                </p>
                <div className="flex gap-3">
                  <input
                    type="text"
                    readOnly
                    value={`webcal://tamvaktinde.com.tr/api/business/${user?.business_id || user?._id}/calendar.ics`}
                    className="input flex-1 bg-white text-sm"
                  />
                  <button
                    onClick={() => {
                      const businessId = user?.business_id || user?._id;
                      navigator.clipboard.writeText(
                        `webcal://tamvaktinde.com.tr/api/business/${businessId}/calendar.ics`,
                      );
                      toast.success("Link kopyalandı!");
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Globe className="w-4 h-4" />
                    Linki Kopyala
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Apple Calendar: Dosya → Yeni Takvim Aboneliği → URL
                  <br />
                  Google Calendar: Ayarlar → URL ile Takvim Ekle
                  <br />
                  Outlook: Takvim → Takvim Ekle → Abonelikten
                  <br />
                </p>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-violet-600" />
                Paket Yönetimi
              </h3>
              <div className="p-4 bg-gradient-to-r from-violet-50 to-indigo-50 rounded-lg border border-violet-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium text-slate-800">
                      Mevcut Paket
                    </p>
                    <p className="text-sm text-slate-600">
                      {dash?.plan === 'enterprise' ? 'Enterprise Paket' : dash?.plan === 'full' ? 'Full Paket' : dash?.plan === 'online' ? 'Online Paket' : 'Fiziksel Paket'}
                    </p>
                  </div>
                  <div className="px-3 py-1 bg-violet-600 text-white text-sm font-semibold rounded-full">
                    {dash?.plan === 'enterprise' ? 'Enterprise' : dash?.plan === 'full' ? 'Full' : dash?.plan === 'online' ? 'Online' : 'Fiziksel'}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => handleUpgradePlan('physical')}
                    disabled={dash?.plan === 'physical'}
                    className="p-3 bg-white border-2 border-violet-200 hover:border-violet-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="text-sm font-semibold text-violet-700">Fiziksel</div>
                    <div className="text-xs text-slate-500">Mağaza/Salon</div>
                  </button>
                  <button
                    onClick={() => handleUpgradePlan('online')}
                    disabled={dash?.plan === 'online'}
                    className="p-3 bg-white border-2 border-violet-200 hover:border-violet-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="text-sm font-semibold text-violet-700">Online</div>
                    <div className="text-xs text-slate-500">Online Hizmet</div>
                  </button>
                  <button
                    onClick={() => handleUpgradePlan('full')}
                    disabled={dash?.plan === 'full'}
                    className="p-3 bg-white border-2 border-violet-200 hover:border-violet-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="text-sm font-semibold text-violet-700">Full</div>
                    <div className="text-xs text-slate-500">Tüm Özellikler</div>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSaveSettings}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Değişiklikleri Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "campaigns" && (
        <div className="animate-in fade-in duration-300">
          <AnalyticsInsightsPanel />
          <div className="card overflow-hidden relative mb-8 bg-gradient-to-br from-fuchsia-50 via-white to-purple-50">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <Sparkles className="w-32 h-32 text-fuchsia-600" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-fuchsia-600 to-purple-600 rounded-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-700 to-purple-700 dark:from-fuchsia-400 dark:to-purple-300 bg-clip-text text-transparent">
                  AI Gelir Arttırma Merkezi
                </h3>
              </div>
              <p className="text-slate-600 mb-6 max-w-2xl">
                Yapay zeka ile saniyeler içinde hedef kitlenize özel WhatsApp
                kampanya fikirleri üretin ve müşterilerinize anında gönderin.
              </p>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl px-4 py-2">
                  <span className="text-2xl">🪙</span>
                  <div>
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                      Kalan Kredi
                    </p>
                    <p className="text-lg font-bold text-amber-800">
                      {Math.max(0, creditsRemaining)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-fuchsia-100">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all outline-none"
                      placeholder="Sektör (Örn: Kafe, Kuaför)"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all outline-none"
                      placeholder="Şehir (Örn: İstanbul)"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all outline-none"
                      placeholder="Hedef Kitle (Örn: Öğrenciler)"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <select
                      className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all outline-none text-slate-600 appearance-none"
                      value={segment}
                      onChange={(e) => setSegment(e.target.value)}
                    >
                      <option value="all">Tüm Müşteriler</option>
                      <option value="inactive_1_week">
                        Son 1 Haftadır Gelmeyenler
                      </option>
                      <option value="inactive_1_month">
                        Son 1 Aydır Gelmeyenler
                      </option>
                      <option value="loyal">
                        Sadık (Çok Gelen) Müşteriler
                      </option>
                    </select>
                  </div>
                  <div className="relative">
                    <Clock3 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all outline-none"
                      placeholder="Kampanya Süresi (Örn: 3 Gün, Hafta Sonu, 1 Ay)"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    disabled={
                      isGenerating ||
                      !sector ||
                      !city
                    }
                    onClick={async () => {
                      if (!sector || !city) {
                        toast.error("Lütfen sektör ve şehir giriniz.");
                        return;
                      }
                      setIsGenerating(true);
                      try {
                        const { data } = await api.post("/ai/campaign", {
                          sector,
                          city,
                          target,
                          segment,
                          duration,
                        });

                        const campaignPayload =
                          data.content || data.data || data;

                        setCampaigns({
                          whatsapp: campaignPayload.whatsapp || "",
                          instagram: campaignPayload.instagram || "",
                          facebook: campaignPayload.facebook || "",
                        });

                        setCreditsRemaining(
                          data.creditsRemaining !== undefined
                            ? data.creditsRemaining
                            : creditsRemaining - 1,
                        );
                        toast.success(
                          "Kampanya içerikleri başarıyla üretildi!",
                        );
                      } catch (err) {
                        if (err.response?.status === 402) {
                          toast.error(
                            err.response?.data?.message ||
                              "Krediniz bitti, lütfen paket yükseltin",
                          );
                        } else {
                          toast.error("Kampanya oluşturulurken hata oluştu.");
                        }
                      } finally {
                        setIsGenerating(false);
                      }
                    }}
                    className="px-8 py-3 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-fuchsia-200 hover:shadow-fuchsia-300 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Üretiliyor...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Fikir Üret
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {campaigns &&
          (campaigns.whatsapp || campaigns.instagram || campaigns.facebook) ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg mb-8">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-5 h-5 text-fuchsia-500" />
                <h3 className="text-lg font-semibold text-slate-800">
                  AI Üretilen Kampanya İçerikleri
                </h3>
              </div>

              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActivePlatformTab("whatsapp")}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                    activePlatformTab === "whatsapp"
                      ? "bg-green-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => setActivePlatformTab("instagram")}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                    activePlatformTab === "instagram"
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Instagram
                </button>
                <button
                  onClick={() => setActivePlatformTab("facebook")}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                    activePlatformTab === "facebook"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Facebook
                </button>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 min-h-[120px] mb-4">
                {activePlatformTab === "whatsapp" && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">
                      WhatsApp Mesajı (max 160 karakter)
                    </p>
                    <p className="text-slate-800 whitespace-pre-wrap">
                      {campaigns.whatsapp || "Henüz içerik üretilmedi"}
                    </p>
                  </div>
                )}
                {activePlatformTab === "instagram" && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">
                      Instagram Gönderi Metni (hashtagler dahil)
                    </p>
                    <p className="text-slate-800 whitespace-pre-wrap">
                      {campaigns.instagram || "Henüz içerik üretilmedi"}
                    </p>
                  </div>
                )}
                {activePlatformTab === "facebook" && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">
                      Facebook Duyuru Metni
                    </p>
                    <p className="text-slate-800 whitespace-pre-wrap">
                      {campaigns.facebook || "Henüz içerik üretilmedi"}
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setSelectedCampaign(campaigns[activePlatformTab]);
                  setCustomMessage(campaigns[activePlatformTab]);
                }}
                className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-200 hover:shadow-emerald-300 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                WhatsApp ile Müşterilere Gönder
              </button>
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-slate-100 rounded-full">
                  <Sparkles className="w-12 h-12 text-slate-400" />
                </div>
              </div>
              <h4 className="text-lg font-semibold text-slate-700 mb-2">
                Henüz kampanya fikri üretilmedi
              </h4>
              <p className="text-slate-500 max-w-md mx-auto">
                Yukarıdaki formu doldurarak yapay zeka ile hedef kitlenize özel
                WhatsApp kampanya fikirleri üretin.
              </p>
            </div>
          )}

          {/* AI GÖRSEL STÜDYOSU - KİLİTLER KIRILMIŞ HALİ */}
          <div className="card overflow-hidden relative bg-gradient-to-br from-violet-50 via-white to-indigo-50">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <Sparkles className="w-32 h-32 text-violet-600" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-violet-700 to-indigo-700 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
                  🎨 AI Görsel Stüdyosu
                </h3>
              </div>
              <p className="text-slate-600 mb-6 max-w-2xl">
                Yapay zeka ile kampanyalarınız için profesyonel görseller
                saniyeler içinde üretin.
              </p>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-violet-100">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Format Seçimi
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setImageFormat("post")}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        imageFormat === "post"
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-1">⬜</div>
                        <div className="text-xs font-semibold">
                          Instagram Post
                        </div>
                        <div className="text-xs text-slate-500">1:1 Kare</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageFormat("story")}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        imageFormat === "story"
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-1">📱</div>
                        <div className="text-xs font-semibold">
                          Instagram Hikaye
                        </div>
                        <div className="text-xs text-slate-500">9:16 Dikey</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageFormat("banner")}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        imageFormat === "banner"
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-1">🖼️</div>
                        <div className="text-xs font-semibold">
                          Afiş / Banner
                        </div>
                        <div className="text-xs text-slate-500">16:9 Yatay</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Görsel Açıklaması
                  </label>
                  <textarea
                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none resize-none"
                    placeholder="Kampanyanız için ne tür bir görsel istiyorsunuz? Örn: Modern ışıklı bir kuaför salonu, pastel tonlarda... Yazı eklemek istiyorsanız tırnak içinde belirtin: 'YAZA ÖZEL %20 İNDİRİM'"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl px-4 py-2">
                    <span className="text-2xl">🪙</span>
                    <div>
                      <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                        Kalan Kredi
                      </p>
                      <p className="text-lg font-bold text-amber-800">
                        {Math.max(0, creditsRemaining)}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  disabled={
                    isGeneratingImage ||
                    !imagePrompt
                  }
                  onClick={async () => {
                    if (!imagePrompt) {
                      toast.error("Lütfen görsel için bir açıklama girin.");
                      return;
                    }
                    setIsGeneratingImage(true);
                    try {
                      const { data } = await api.post("/ai/generate-image", {
                        prompt: imagePrompt,
                        format: imageFormat,
                      });

                      if (data.success && data.imageUrl) {
                        setGeneratedImageUrl(data.imageUrl);
                        
                        // Apply logo overlay if business has a logo
                        if (settings?.logo_url) {
                          await applyLogoOverlay(data.imageUrl);
                        } else {
                          setCompositeImageUrl(data.imageUrl);
                        }
                        
                        setCreditsRemaining(
                          data.remainingCredits !== undefined
                            ? data.remainingCredits
                            : creditsRemaining - 1,
                        );
                        toast.success("Görsel başarıyla üretildi!");
                      } else {
                        toast.error("Görsel üretilemedi.");
                      }
                    } catch (err) {
                      if (
                        err.response?.status === 403 ||
                        err.response?.status === 402
                      ) {
                        toast.error("Krediniz bitti. Lütfen kredi yükleyin.");
                      } else {
                        toast.error("Görsel üretilirken bir hata oluştu.");
                      }
                    } finally {
                      setIsGeneratingImage(false);
                    }
                  }}
                  className="w-full px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isGeneratingImage ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Üretiliyor (Ort. 10-15 Sn)...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Görsel Üret (1 Kredi)
                    </>
                  )}
                </button>
              </div>

              {compositeImageUrl && (
                <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg border border-violet-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-violet-500" />
                    <h4 className="text-lg font-semibold text-slate-800">
                      Üretilen Görsel
                    </h4>
                  </div>
                  <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={compositeImageUrl}
                      alt="AI Generated"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  <div className="mt-4 flex justify-end">
                    <a
                      href={compositeImageUrl}
                      download="ai-generated-image.png"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-200 hover:shadow-emerald-300 transition-all duration-300 flex items-center gap-2"
                    >
                      <Download className="w-5 h-5" />
                      İndir / Kaydet
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() =>
          setDeleteModal({ isOpen: false, type: null, id: null, name: "" })
        }
        onConfirm={confirmDelete}
        title={deleteModal.type === "service" ? "Hizmeti Sil" : "Personeli Sil"}
        message={`${deleteModal.type === "service" ? "Bu hizmeti" : "Bu personeli"} silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        confirmText="Sil"
        cancelText="İptal"
      />

      <Modal
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
        title="AI Görsel Jetonu Satın Al"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            AI görsel üretimi için jeton paketleri seçin. Her görsel üretimi 1 jeton harcar.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[5, 10, 15, 20, 50].map((amount) => (
              <button
                key={amount}
                onClick={() => handleBuyTokens(amount)}
                className="p-4 bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 hover:border-violet-400 hover:shadow-lg rounded-xl transition-all duration-300 flex flex-col items-center gap-2 group"
              >
                <div className="text-3xl">🪙</div>
                <div className="text-2xl font-bold text-violet-700">{amount}</div>
                <div className="text-xs text-slate-500">Jeton</div>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showServiceEditModal}
        onClose={handleCancelEdit}
        title="Hizmet Düzenle"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmittingService(true);
            try {
              const serviceData = {
                name: serviceForm.name,
                duration: Number(serviceForm.duration),
                price: serviceForm.price ? Number(serviceForm.price) : null,
                description: serviceForm.description,
                critical_points: serviceForm.critical_points,
                process_steps: serviceForm.process_steps,
                is_online: serviceForm.is_online,
                consumed_products: serviceForm.consumed_products,
                assigned_staff: serviceForm.assigned_staff,
              };

              await api.put(
                `/business/services/${editingService._id}`,
                serviceData,
              );
              toast.success("Servis başarıyla güncellendi!");
              handleCancelEdit();
              load();
            } catch (err) {
              console.error("Hata:", err);
              toast.error(
                err.response?.data?.message ||
                  "Servis güncellenirken hata oluştu.",
              );
            } finally {
              setIsSubmittingService(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Servis Adı
            </label>
            <input
              type="text"
              value={serviceForm.name}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, name: e.target.value })
              }
              className="input w-full"
              required
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Süre (Dk)
              </label>
              <input
                type="number"
                value={serviceForm.duration}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, duration: e.target.value })
                }
                className="input w-full"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Fiyat (TL)
              </label>
              <input
                type="number"
                value={serviceForm.price}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, price: e.target.value })
                }
                className="input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Hizmet Açıklaması
            </label>
            <textarea
              value={serviceForm.description}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, description: e.target.value })
              }
              className="input w-full h-20 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kritik Noktalar
            </label>
            <textarea
              value={serviceForm.critical_points}
              onChange={(e) =>
                setServiceForm({
                  ...serviceForm,
                  critical_points: e.target.value,
                })
              }
              className="input w-full h-20 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              İşlem Süreçleri
            </label>
            <textarea
              value={serviceForm.process_steps}
              onChange={(e) =>
                setServiceForm({
                  ...serviceForm,
                  process_steps: e.target.value,
                })
              }
              className="input w-full h-20 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Tüketilen Ürünler
            </label>
            <div className="space-y-2">
              {serviceForm.consumed_products.map((item, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <select
                    value={item.product_id}
                    onChange={(e) => {
                      const newProducts = [...serviceForm.consumed_products];
                      newProducts[index].product_id = e.target.value;
                      setServiceForm({ ...serviceForm, consumed_products: newProducts });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Ürün seçin</option>
                    {products.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.name} (Stok: {product.stock} {product.unit})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => {
                      const newProducts = [...serviceForm.consumed_products];
                      newProducts[index].quantity = parseInt(e.target.value);
                      setServiceForm({ ...serviceForm, consumed_products: newProducts });
                    }}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    placeholder="Miktar"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newProducts = serviceForm.consumed_products.filter((_, i) => i !== index);
                      setServiceForm({ ...serviceForm, consumed_products: newProducts });
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  setServiceForm({
                    ...serviceForm,
                    consumed_products: [...serviceForm.consumed_products, { product_id: "", quantity: 1 }],
                  });
                }}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Ürün Ekle
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Bu Hizmeti Verebilecek Personeller
            </label>
            <div className="space-y-2">
              {staff.map((staffMember) => (
                <label key={staffMember._id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={serviceForm.assigned_staff.includes(staffMember._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setServiceForm({ ...serviceForm, assigned_staff: [...serviceForm.assigned_staff, staffMember._id] });
                      } else {
                        setServiceForm({ ...serviceForm, assigned_staff: serviceForm.assigned_staff.filter(id => id !== staffMember._id) });
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">{staffMember.name}</span>
                </label>
              ))}
              {staff.length === 0 && (
                <p className="text-sm text-slate-500 italic">Henüz personel eklenmemiş</p>
              )}
            </div>
          </div>
          {(() => {
            const canUseOnline =
              dash?.plan === "full" ||
              dash?.plan === "online" ||
              dash?.plan === "enterprise" ||
              dash?.extraFeatures?.onlineUnlocked;
            return (
              <div
                className={`flex items-center gap-3 p-4 rounded-lg border ${canUseOnline ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200" : "bg-slate-50 border-slate-200 opacity-60"}`}
              >
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={serviceForm.is_online}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        is_online: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                    disabled={!canUseOnline}
                  />
                  <div
                    className={`w-11 h-6 ${canUseOnline ? "bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300" : "bg-slate-300"} rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${canUseOnline ? "peer-checked:bg-indigo-600" : "peer-checked:bg-slate-400"}`}
                  ></div>
                </label>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 flex items-center gap-2">
                    🌐 Online Görüşme (Google Meet)
                    {!canUseOnline && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                        🔒 Premium
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-slate-600">
                    Bu hizmet seçildiğinde müşteriye otomatik Google Meet linki
                    gönderilir.
                  </p>
                </div>
                {!canUseOnline && (
                  <button
                    type="button"
                    onClick={() => handleUpgradePlan('online')}
                    className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold rounded-lg shadow-md transition-all"
                  >
                    Paketi Yükselt
                  </button>
                )}
              </div>
            );
          })()}
          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="btn-secondary px-4"
            >
              İptal
            </button>
            <button
              type="submit"
              className="btn-primary px-4"
              disabled={isSubmittingService}
            >
              {isSubmittingService ? "İşleniyor..." : "Kaydet"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!selectedCampaign}
        onClose={() => setSelectedCampaign(null)}
        title="Kampanyayı Düzenle ve Gönder"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Müşterilerinize gidecek mesajı göndermeden önce
            kişiselleştirebilirsiniz.
          </p>
          <textarea
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full h-32 p-3 border rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none resize-none text-sm"
          />
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setSelectedCampaign(null)}
              className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              onClick={async () => {
                try {
                  await api.post("/business/campaign/send", {
                    campaignText: customMessage,
                    segment,
                  });
                  toast.success("Kampanya mesajları başarıyla gönderiliyor!");
                  setSelectedCampaign(null);
                } catch (error) {
                  toast.error("Gönderim sırasında hata oluştu.");
                }
              }}
              className="px-6 py-2 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-700 hover:to-purple-700 text-white font-medium rounded-lg shadow-md transition-all"
            >
              🚀 Şimdi Gönder
            </button>
          </div>
        </div>
      </Modal>

      {/* Create Branch Modal */}
      <Modal isOpen={showBranchModal} onClose={() => setShowBranchModal(false)} title="Yeni Şube Oluştur">
        <form onSubmit={handleCreateBranch} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Şube Adı *
            </label>
            <input
              type="text"
              required
              value={branchForm.name}
              onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
              className="input w-full"
              placeholder="Örn: Kadıköy Şubesi"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Telefon *
            </label>
            <input
              type="tel"
              required
              value={branchForm.phone}
              onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
              className="input w-full"
              placeholder="05551234567"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              E-posta
            </label>
            <input
              type="email"
              value={branchForm.email}
              onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
              className="input w-full"
              placeholder="sube@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Şehir
            </label>
            <input
              type="text"
              value={branchForm.city}
              onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
              className="input w-full"
              placeholder="İstanbul"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Adres
            </label>
            <textarea
              value={branchForm.address}
              onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
              className="input w-full h-24 resize-none"
              placeholder="Mahalle, Sokak No..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowBranchModal(false)}
              className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg shadow-md transition-all"
            >
              Şube Oluştur
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Branch Modal */}
      <ConfirmModal
        isOpen={showDeleteBranchModal}
        onClose={() => {
          setShowDeleteBranchModal(false);
          setSelectedBranch(null);
        }}
        onConfirm={handleDeleteBranch}
        title="Şubeyi Sil"
        message={`"${selectedBranch?.name}" şubesini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
      />

      {/* Walk-in Modal */}
      <Modal isOpen={showWalkInModal} onClose={() => setShowWalkInModal(false)} title="Hızlı Müşteri Geldi">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Telefon Numarası *
            </label>
            <div className="flex gap-2">
              <input
                type="tel"
                value={walkInPhone}
                onChange={(e) => setWalkInPhone(e.target.value)}
                className="input flex-1"
                placeholder="05551234567"
              />
              <button
                onClick={handleSearchCustomer}
                disabled={searchingCustomer}
                className="btn-primary px-4"
              >
                {searchingCustomer ? "Aranıyor..." : "Ara"}
              </button>
            </div>
          </div>

          {walkInCustomer ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="font-medium text-green-800">Müşteri Bulundu:</p>
              <p className="text-green-700">{walkInCustomer.name} - {walkInCustomer.phone}</p>
            </div>
          ) : walkInNewCustomer.phone ? (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
              <p className="font-medium text-amber-800">Yeni Müşteri Kaydı:</p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Ad Soyad *
                </label>
                <input
                  type="text"
                  value={walkInNewCustomer.name}
                  onChange={(e) => setWalkInNewCustomer({ ...walkInNewCustomer, name: e.target.value })}
                  className="input w-full"
                  placeholder="Müşteri Adı"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Hizmetler *
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {services.map((service) => (
                <label key={service._id} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={walkInServices.includes(service._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setWalkInServices([...walkInServices, service._id]);
                      } else {
                        setWalkInServices(walkInServices.filter((id) => id !== service._id));
                      }
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-700">{service.name}</p>
                    <p className="text-sm text-slate-500">{service.duration} dakika - ₺{service.price}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => {
                setShowWalkInModal(false);
                setWalkInPhone("");
                setWalkInCustomer(null);
                setWalkInNewCustomer({ name: "", phone: "" });
                setWalkInServices([]);
              }}
              className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleCreateWalkIn}
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium rounded-lg shadow-md transition-all"
            >
              Randevu Oluştur
            </button>
          </div>
        </div>
      </Modal>

      {/* Extra Services Modal */}
      <Modal isOpen={showExtraServiceModal} onClose={() => setShowExtraServiceModal(false)} title="Ek Hizmet Ekle">
        <div className="space-y-4">
          <div>
            <p className="text-sm text-slate-600 mb-4">
              {selectedAppointmentForExtra?.customer_id?.name} için ek hizmet seçin:
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Hizmetler *
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {services.map((service) => (
                <label key={service._id} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extraServicesToAdd.includes(service._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setExtraServicesToAdd([...extraServicesToAdd, service._id]);
                      } else {
                        setExtraServicesToAdd(extraServicesToAdd.filter((id) => id !== service._id));
                      }
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-700">{service.name}</p>
                    <p className="text-sm text-slate-500">{service.duration} dakika - ₺{service.price}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => {
                setShowExtraServiceModal(false);
                setSelectedAppointmentForExtra(null);
                setExtraServicesToAdd([]);
              }}
              className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleAddExtraServices}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-lg shadow-md transition-all"
            >
              Ekle
            </button>
          </div>
        </div>
      </Modal>
      {/* Düzenli Randevu / Rezervasyon Oluştur Modalı */}
      {showRecurringModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-lg w-full p-6 animate-ios-zoom">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.08] mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Düzenli Randevu / Rezervasyon Oluştur
              </h3>
              <button
                type="button"
                onClick={() => setShowRecurringModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08]"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateRecurring} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Müşteri</label>
                  <select
                    value={recurringForm.customer_id}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, customer_id: e.target.value }))}
                    className="input"
                  >
                    <option value="">Müşteri Seçin (Opsiyonel)</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hizmet</label>
                  <select
                    value={recurringForm.service_id}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, service_id: e.target.value }))}
                    className="input"
                  >
                    <option value="">Hizmet Seçin (Opsiyonel)</option>
                    {services.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.duration || 30} dk)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">İlk Tarih *</label>
                  <input
                    type="date"
                    required
                    value={recurringForm.date}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, date: e.target.value }))}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Saat *</label>
                  <input
                    type="time"
                    required
                    value={recurringForm.time}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, time: e.target.value }))}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tekrar Sıklığı</label>
                  <select
                    value={recurringForm.frequency}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, frequency: e.target.value }))}
                    className="input"
                  >
                    <option value="weekly">Her Hafta</option>
                    <option value="biweekly">2 Haftada Bir</option>
                    <option value="monthly">Her Ay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tekrar Sayısı (2–12)</label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={recurringForm.occurrences}
                    onChange={(e) => setRecurringForm((p) => ({ ...p, occurrences: e.target.value }))}
                    className="input font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Not</label>
                <input
                  type="text"
                  value={recurringForm.note}
                  onChange={(e) => setRecurringForm((p) => ({ ...p, note: e.target.value }))}
                  className="input"
                  placeholder="Örn: Haftalık düzenli seans / VIP masa"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowRecurringModal(false)} className="btn-soft">
                  İptal
                </button>
                <button type="submit" disabled={recurringSubmitting} className="btn-primary">
                  {recurringSubmitting ? "Oluşturuluyor..." : "Seriyi Oluştur"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Randevu / Rezervasyon Erteleme Modalı */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-md w-full p-6 animate-ios-zoom">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              Randevu / Rezervasyon Ertele
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Yeni tarih ve saati seçip onaylayın.
            </p>
            <form onSubmit={handleBusinessReschedule} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Yeni Tarih *</label>
                <input
                  type="date"
                  required
                  value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm((p) => ({ ...p, date: e.target.value }))}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Yeni Saat *</label>
                <input
                  type="time"
                  required
                  value={rescheduleForm.time}
                  onChange={(e) => setRescheduleForm((p) => ({ ...p, time: e.target.value }))}
                  className="input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRescheduleTarget(null)} className="btn-soft">
                  Vazgeç
                </button>
                <button type="submit" disabled={rescheduleSubmitting} className="btn-primary">
                  {rescheduleSubmitting ? "Güncelleniyor..." : "Ertelemeyi Onayla"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
