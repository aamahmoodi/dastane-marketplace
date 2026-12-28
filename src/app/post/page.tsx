'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  ImagePlus,
  Images,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { Ad, CategoryId, PrepStatus, User } from '@/types';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/categories';
import { IRAN_CITIES } from '@/data/cities';
import { SAMPLE_UPLOAD_IMAGES } from '@/data/seedAds';
import { compressImageFile } from '@/lib/imageCompress';
import {
  formatPriceInput,
  isValidIranMobile,
  normalizeIranMobile,
  parsePriceInput,
  toPersianDigits,
} from '@/lib/format';
import { Badge, Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { AdCard } from '@/components/ads/AdCard';
import { CategoryIcon } from '@/components/ads/CategoryIcon';

interface FormErrors {
  title?: string;
  description?: string;
  price?: string;
  city?: string;
  neighborhood?: string;
  sellerName?: string;
  sellerPhone?: string;
}

const MAX_IMAGES = 4;

export default function PostAdPage() {
  const router = useRouter();
  const { user, addAd, openAuthModal, showToast } = useApp();

  // Section 1: Product info
  const [category, setCategory] = useState<CategoryId>('pickles-snacks');
  const [title, setTitle] = useState('');
  const [prepStatus, setPrepStatus] = useState<PrepStatus>('ready');
  const [unitOrSpec, setUnitOrSpec] = useState('');
  const [description, setDescription] = useState('');

  // Section 2: Images
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);

  // Section 3: Price, location & contact
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [priceText, setPriceText] = useState('');
  const [city, setCity] = useState('تهران');
  const [neighborhood, setNeighborhood] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fieldRefs = useRef<Record<keyof FormErrors, HTMLElement | null>>({
    title: null,
    description: null,
    price: null,
    city: null,
    neighborhood: null,
    sellerName: null,
    sellerPhone: null,
  });

  // Pre-fill seller info when user is logged in (only if fields are empty)
  useEffect(() => {
    if (user) {
      setSellerName((prev) => (prev.trim() ? prev : user.name));
      setSellerPhone((prev) => (prev.trim() ? prev : user.phone));
    }
  }, [user]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      showToast(`حداکثر ${toPersianDigits(MAX_IMAGES)} تصویر می‌توانید انتخاب کنید.`, 'info');
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    setIsCompressing(true);

    try {
      const compressed: string[] = [];
      for (const file of files) {
        const dataUrl = await compressImageFile(file, 900, 0.75);
        compressed.push(dataUrl);
      }
      setImages((prev) => [...prev, ...compressed].slice(0, MAX_IMAGES));
      showToast(
        `${toPersianDigits(compressed.length)} تصویر فشرده‌سازی و اضافه شد.`,
        'success'
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'خطا در پردازش تصویر انتخاب‌شده.';
      showToast(message, 'error');
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFilesSelected(e.dataTransfer.files);
  };

  const toggleSampleImage = (src: string) => {
    setImages((prev) => {
      if (prev.includes(src)) {
        return prev.filter((item) => item !== src);
      }
      if (prev.length >= MAX_IMAGES) {
        showToast(`حداکثر ${toPersianDigits(MAX_IMAGES)} تصویر مجاز است.`, 'info');
        return prev;
      }
      return [...prev, src];
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (title.trim().length < 5) {
      next.title = 'عنوان آگهی باید حداقل ۵ کاراکتر باشد.';
    }
    if (description.trim().length < 15) {
      next.description = 'لطفاً توضیحات کامل‌تری (حداقل ۱۵ کاراکتر) بنویسید.';
    }
    if (!isNegotiable) {
      const parsed = parsePriceInput(priceText);
      if (parsed === null || parsed < 1000) {
        next.price = 'لطفاً قیمت معتبر وارد کنید یا گزینه «قیمت توافقی» را فعال نمایید.';
      }
    }
    if (!city) {
      next.city = 'لطفاً شهر را انتخاب کنید.';
    }
    if (neighborhood.trim().length < 2) {
      next.neighborhood = 'لطفاً نام محله را وارد کنید.';
    }
    if (sellerName.trim().length < 2) {
      next.sellerName = 'لطفاً نام تولیدکننده یا فروشنده را وارد کنید.';
    }
    if (!isValidIranMobile(sellerPhone)) {
      next.sellerPhone = 'شماره تماس باید با ۰۹ شروع شود و ۱۱ رقم باشد.';
    }

    return next;
  };

  const publishNow = (activeUser?: User) => {
    const finalName = sellerName.trim() || activeUser?.name || 'تولیدکننده خانگی';
    const finalPhone = normalizeIranMobile(sellerPhone || activeUser?.phone || '');
    const finalPrice = isNegotiable ? null : parsePriceInput(priceText);

    const created = addAd({
      title: title.trim(),
      category,
      price: finalPrice,
      city,
      neighborhood: neighborhood.trim(),
      description: description.trim(),
      images,
      prepStatus,
      unitOrSpec: unitOrSpec.trim() || undefined,
      sellerName: finalName,
      sellerPhone: finalPhone,
    });

    showToast('آگهی شما با موفقیت منتشر شد!', 'success');
    router.push(`/ads/${created.id}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    const errorOrder: Array<keyof FormErrors> = [
      'title',
      'description',
      'price',
      'city',
      'neighborhood',
      'sellerName',
      'sellerPhone',
    ];
    const firstErrorKey = errorOrder.find((key) => Boolean(validationErrors[key]));

    if (firstErrorKey) {
      const target = fieldRefs.current[firstErrorKey];
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target?.focus();
      showToast('لطفاً فیلدهای مشخص‌شده را بررسی و تکمیل کنید.', 'error');
      return;
    }

    // Smooth login gate: form stays intact; if not logged in, open AuthModal then publish immediately
    if (!user) {
      openAuthModal((loggedInUser) => {
        publishNow(loggedInUser);
      });
      return;
    }

    publishNow(user);
  };

  // Live preview ad object for sticky desktop preview card
  const previewAd = useMemo<Ad>(
    () => ({
      id: 'preview',
      title: title.trim() || 'عنوان محصول خانگی یا دست‌ساز شما اینجا نمایش داده می‌شود',
      category,
      price: isNegotiable ? null : parsePriceInput(priceText),
      city: city || 'تهران',
      neighborhood: neighborhood.trim() || 'نام محله',
      description: description.trim(),
      images,
      prepStatus,
      unitOrSpec: unitOrSpec.trim() || undefined,
      sellerName: sellerName.trim() || user?.name || 'نام تولیدکننده',
      sellerPhone: sellerPhone || user?.phone || '09120000000',
      createdAt: new Date().toISOString(),
    }),
    [
      title,
      category,
      isNegotiable,
      priceText,
      city,
      neighborhood,
      description,
      images,
      prepStatus,
      unitOrSpec,
      sellerName,
      sellerPhone,
      user,
    ]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-xl font-extrabold text-[#231F1E] sm:text-2xl">ثبت آگهی جدید</h1>
        <p className="mt-1 text-xs leading-6 text-[#6E655F] sm:text-sm">
          محصول خانگی یا دست‌ساز خود را در کمتر از ۲ دقیقه در ویترین دستانه منتشر کنید.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Form Column (Right / Start: 8 cols) */}
        <form onSubmit={handleSubmit} noValidate className="min-w-0 space-y-6 lg:col-span-8">
          {/* Section 1: Product Info */}
          <section className="space-y-5 rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#EAE2D6] pb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C85A32]/12 text-xs font-extrabold text-[#C85A32] tabular-nums">
                ۱
              </span>
              <h2 className="text-base font-extrabold text-[#231F1E]">اطلاعات محصول</h2>
            </div>

            {/* Category selector cards */}
            <div>
              <p className="mb-2 text-sm font-semibold text-[#231F1E]">
                دسته‌بندی <span className="text-[#C53929]">*</span>
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={[
                        'flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-all',
                        active
                          ? 'border-[#C85A32] bg-[#C85A32]/8 text-[#C85A32] ring-2 ring-[#C85A32]/15'
                          : 'border-[#EAE2D6] bg-[#FAF7F2]/60 text-[#231F1E] hover:bg-[#F2ECE1]',
                      ].join(' ')}
                    >
                      <CategoryIcon category={cat.id} size={20} />
                      <span className="text-xs font-bold leading-4">{cat.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              ref={(el) => {
                fieldRefs.current.title = el;
              }}
              label="عنوان آگهی"
              placeholder="مثلاً: ترشی لیته خانگی با سرکه سیب طبیعی"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              error={errors.title}
              hint={`حداقل ۵ کاراکتر (${toPersianDigits(title.trim().length)} کاراکتر)`}
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-sm font-semibold text-[#231F1E]">
                  وضعیت آماده‌سازی <span className="text-[#C53929]">*</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: 'ready', label: 'آماده تحویل' },
                      { value: 'made-to-order', label: 'سفارشی' },
                    ] as const
                  ).map((opt) => {
                    const active = prepStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPrepStatus(opt.value)}
                        className={[
                          'h-11 rounded-xl border text-sm font-semibold transition-all',
                          active
                            ? 'border-[#3F624D] bg-[#EAF2EC] text-[#3F624D]'
                            : 'border-[#EAE2D6] bg-[#FFFFFF] text-[#6E655F] hover:bg-[#F2ECE1]/60',
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Input
                label="وزن، ابعاد یا مشخصه بسته (اختیاری)"
                placeholder="مثلاً: شیشه ۷۰۰ گرمی یا سایز ۲۰×۲۰"
                value={unitOrSpec}
                onChange={(e) => setUnitOrSpec(e.target.value)}
              />
            </div>

            <Textarea
              ref={(el) => {
                fieldRefs.current.description = el;
              }}
              label="توضیحات کامل محصول"
              placeholder="مواد اولیه، روش تهیه، نحوه بسته‌بندی و زمان تحویل را توضیح دهید..."
              rows={5}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              error={errors.description}
              required
            />
          </section>

          {/* Section 2: Images */}
          <section className="space-y-4 rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE2D6] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C85A32]/12 text-xs font-extrabold text-[#C85A32] tabular-nums">
                  ۲
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#231F1E]">تصاویر آگهی</h2>
                  <p className="text-xs text-[#6E655F]">
                    تا {toPersianDigits(MAX_IMAGES)} عکس می‌توانید بارگذاری کنید (فشرده‌سازی خودکار)
                  </p>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSampleModalOpen(true)}
              >
                <Images size={15} strokeWidth={1.75} className="text-[#C85A32]" />
                <span>انتخاب از تصاویر نمونه</span>
              </Button>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={[
                'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
                isDragging
                  ? 'border-[#C85A32] bg-[#C85A32]/5'
                  : 'border-[#DCD1C1] bg-[#FAF7F2]/70 hover:border-[#C85A32]/60',
              ].join(' ')}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => void handleFilesSelected(e.target.files)}
              />

              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFFFF] text-[#C85A32] border border-[#EAE2D6] shadow-sm">
                {isCompressing ? (
                  <Loader2 size={22} strokeWidth={1.75} className="animate-spin" />
                ) : (
                  <UploadCloud size={22} strokeWidth={1.75} />
                )}
              </span>

              <p className="mt-3 text-sm font-bold text-[#231F1E]">
                {isCompressing
                  ? 'در حال فشرده‌سازی تصاویر...'
                  : 'تصاویر را اینجا بکشید و رها کنید'}
              </p>
              <p className="mt-1 text-xs text-[#6E655F]">
                یا از دستگاه خود انتخاب کنید ({toPersianDigits(images.length)} از{' '}
                {toPersianDigits(MAX_IMAGES)} عکس انتخاب شده)
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={images.length >= MAX_IMAGES || isCompressing}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={15} strokeWidth={1.75} />
                  <span>انتخاب عکس از سیستم</span>
                </Button>
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((src, idx) => (
                  <div
                    key={`${idx}-${src.slice(0, 32)}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#EAE2D6] bg-[#F2ECE1]"
                  >
                    <img
                      src={src}
                      alt={`تصویر ${toPersianDigits(idx + 1)}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <Badge
                        variant="surface"
                        size="sm"
                        className="absolute start-1.5 top-1.5 shadow-sm"
                      >
                        تصویر اصلی
                      </Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="حذف تصویر"
                      className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[#231F1E]/75 text-white transition-colors hover:bg-[#C53929]"
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 3: Price, Location & Contact */}
          <section className="space-y-5 rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#EAE2D6] pb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C85A32]/12 text-xs font-extrabold text-[#C85A32] tabular-nums">
                ۳
              </span>
              <h2 className="text-base font-extrabold text-[#231F1E]">قیمت، موقعیت و تماس</h2>
            </div>

            {/* Price + Negotiable Switch */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
              <Input
                ref={(el) => {
                  fieldRefs.current.price = el;
                }}
                label="قیمت محصول"
                placeholder="مثلاً: ۲۵۰٬۰۰۰"
                inputMode="numeric"
                value={isNegotiable ? '' : priceText}
                disabled={isNegotiable}
                onChange={(e) => {
                  setPriceText(formatPriceInput(e.target.value));
                  if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                }}
                endAdornment="تومان"
                error={errors.price}
                required={!isNegotiable}
                className="tabular-nums"
              />

              <div className="flex h-11 items-center justify-between rounded-xl border border-[#EAE2D6] bg-[#FAF7F2] px-3.5">
                <label
                  htmlFor="negotiable-toggle"
                  className="cursor-pointer text-sm font-semibold text-[#231F1E]"
                >
                  قیمت توافقی است
                </label>
                <button
                  id="negotiable-toggle"
                  type="button"
                  role="switch"
                  aria-checked={isNegotiable}
                  onClick={() => {
                    setIsNegotiable((prev) => !prev);
                    setErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  className={[
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                    isNegotiable ? 'bg-[#3F624D]' : 'bg-[#D6CCBE]',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform',
                      isNegotiable ? '-translate-x-[22px]' : '-translate-x-1',
                    ].join(' ')}
                  />
                </button>
              </div>
            </div>

            {/* City & Neighborhood */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                ref={(el) => {
                  fieldRefs.current.city = el;
                }}
                label="شهر"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                }}
                options={IRAN_CITIES.map((c) => ({ value: c, label: c }))}
                error={errors.city}
                required
              />

              <Input
                ref={(el) => {
                  fieldRefs.current.neighborhood = el;
                }}
                label="محله"
                placeholder="مثلاً: پونک، گلسار، جلفا"
                value={neighborhood}
                onChange={(e) => {
                  setNeighborhood(e.target.value);
                  if (errors.neighborhood) {
                    setErrors((prev) => ({ ...prev, neighborhood: undefined }));
                  }
                }}
                error={errors.neighborhood}
                required
              />
            </div>

            {/* Seller Name & Phone */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                ref={(el) => {
                  fieldRefs.current.sellerName = el;
                }}
                label="نام تولیدکننده / فروشنده"
                placeholder="مثلاً: مریم رضایی"
                value={sellerName}
                onChange={(e) => {
                  setSellerName(e.target.value);
                  if (errors.sellerName) setErrors((prev) => ({ ...prev, sellerName: undefined }));
                }}
                error={errors.sellerName}
                required
              />

              <Input
                ref={(el) => {
                  fieldRefs.current.sellerPhone = el;
                }}
                label="شماره تماس"
                placeholder="09123456789"
                dir="ltr"
                inputMode="numeric"
                value={sellerPhone}
                onChange={(e) => {
                  setSellerPhone(e.target.value);
                  if (errors.sellerPhone) {
                    setErrors((prev) => ({ ...prev, sellerPhone: undefined }));
                  }
                }}
                error={errors.sellerPhone}
                required
                className="text-left tabular-nums"
              />
            </div>

            {!user && (
              <div className="flex items-start gap-2.5 rounded-xl bg-[#EAF2EC] px-4 py-3 text-xs leading-5 text-[#3F624D]">
                <Sparkles size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
                <span>
                  نگران ورود نباشید! پس از زدن دکمه «انتشار آگهی»، پنجره ورود ۲ مرحله‌ای باز می‌شود و
                  بدون پاک شدن اطلاعات فرم، آگهی‌تان بلافاصله منتشر خواهد شد.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Button variant="secondary" size="lg" onClick={() => router.push('/')}>
                انصراف
              </Button>
              <Button type="submit" variant="primary" size="lg" className="min-w-[180px]">
                انتشار آگهی در ویترین
              </Button>
            </div>
          </section>
        </form>

        {/* Sticky Live Preview Column (Desktop Only) */}
        <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <div className="space-y-3 rounded-2xl border border-[#EAE2D6] bg-[#F2ECE1]/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#231F1E]">پیش‌نمایش زنده کارت آگهی</span>
              <Badge variant="surface" size="sm">
                هم‌زمان
              </Badge>
            </div>

            <AdCard ad={previewAd} disableLink />

            <p className="text-xs leading-5 text-[#6E655F]">
              آگهی شما دقیقاً با همین ظاهر و ساختار پس از انتشار در ابتدای ویترین نمایش داده می‌شود.
            </p>
          </div>
        </aside>
      </div>

      {/* Sample Images Picker Modal */}
      <Modal
        open={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        title="انتخاب از تصاویر نمونه"
        description="برای تست سریع می‌توانید یک یا چند تصویر آماده انتخاب کنید."
        size="md"
      >
        <div className="grid grid-cols-2 gap-3">
          {SAMPLE_UPLOAD_IMAGES.map((sample) => {
            const selected = images.includes(sample.src);
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => toggleSampleImage(sample.src)}
                className={[
                  'group relative overflow-hidden rounded-2xl border-2 text-start transition-all',
                  selected
                    ? 'border-[#C85A32] ring-2 ring-[#C85A32]/20'
                    : 'border-[#EAE2D6] hover:border-[#C85A32]/50',
                ].join(' ')}
              >
                <div className="aspect-[4/3] w-full bg-[#F2ECE1]">
                  <img
                    src={sample.src}
                    alt={sample.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 bg-[#FFFFFF] px-3 py-2">
                  <span className="truncate text-xs font-bold text-[#231F1E]">{sample.label}</span>
                  <span
                    className={[
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                      selected
                        ? 'border-[#C85A32] bg-[#C85A32] text-white'
                        : 'border-[#EAE2D6] bg-white',
                    ].join(' ')}
                  >
                    {selected && <Check size={12} strokeWidth={2.5} />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="primary" size="md" onClick={() => setSampleModalOpen(false)}>
            تأیید و ادامه ({toPersianDigits(images.length)} تصویر)
          </Button>
        </div>
      </Modal>
    </div>
  );
}
