import { RegistrationFormData } from "@/types/registration";
import { t } from "@/i18n";

// Kiểm tra định dạng ngày theo dd/mm/yyyy
const isValidDate = (value: string): boolean => {
  const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = value.match(regex);
  if (!match) return false;
  const [, day, month, year] = match.map(Number);
  if (month < 1 || month > 12) return false;
  const maxDay = new Date(year, month, 0).getDate();
  return day >= 1 && day <= maxDay;
};

export const validateForm = (formData: RegistrationFormData): string | null => {
  // Kiểm tra bắt buộc nhập
  if (!formData.fullName.trim()) return t("registration.validate.fullName");
  if (!formData.dateOfBirth.trim()) return t("registration.validate.dateOfBirth");
  if (!formData.placeOfBirth.trim()) return t("registration.validate.placeOfBirth");
  if (!formData.nationality.trim()) return t("registration.validate.nationality");
  if (!formData.identity.number.trim()) return t("registration.validate.identityNumber");
  if (!formData.identity.issuedDate.trim()) return t("registration.validate.identityIssuedDate");
  if (!formData.identity.issuedPlace.trim()) return t("registration.validate.identityIssuedPlace");
  if (!formData.permanentAddress.trim()) return t("registration.validate.permanentAddress");
  if (!formData.phoneNumber.trim()) return t("registration.validate.phoneNumber");
  if (!formData.day.trim() || !formData.month.trim() || !formData.year.trim())
    return t("registration.validate.date");
  if (!formData.sendTo.trim()) return t("registration.validate.sendTo");

  // Kiểm tra định dạng
  if (!/^\d{12}$/.test(formData.identity.number.trim()))
    return t("registration.validate.identityNumberFormat");

  if (!/^\d{10}$/.test(formData.phoneNumber.trim()))
    return t("registration.validate.phoneNumberFormat");

  if (!isValidDate(formData.dateOfBirth.trim()))
    return t("registration.validate.dateOfBirthFormat");

  if (!isValidDate(formData.identity.issuedDate.trim()))
    return t("registration.validate.identityIssuedDateFormat");

  return null;
};