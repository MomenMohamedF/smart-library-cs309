import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Icon } from "../components/LibraryArtwork";
import { AuthField, AuthPasswordField } from "../components/AuthField";
import Navbar from "../components/Navbar";
import "./ProfilePage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SUBJECT_OPTIONS = [
  "Computer Science",
  "Engineering",
  "Mathematics",
  "Literature",
  "History",
  "Natural Sciences",
  "Research & Journals",
  "Business & Economics",
];

const ROLE_DETAILS = {
  student: {
    idLabel: "University ID",
    accessTitle: "Student Access",
    summary:
      "Search titles, reserve available physical copies, review borrowed books, and read approved digital resources online.",
  },
  librarian: {
    idLabel: "Staff ID",
    accessTitle: "Librarian Access",
    summary:
      "Manage book catalog records, track copy availability, approve reservations, and record loans & returns.",
  },
  doctor: {
    idLabel: "Faculty ID",
    accessTitle: "Doctor Access",
    summary:
      "Search academic references, recommend course textbooks, reserve physical copies, and access approved digital research.",
  },
  instructor: {
    idLabel: "Instructor ID",
    accessTitle: "Instructor Access",
    summary:
      "Discover course materials, reserve library copies for teaching, review resources, and read approved digital editions.",
  },
};

function buildFormState(user) {
  return {
    name: user?.name || "",
    email: user?.email || "",
    universityId: user?.universityId || "",
    department: user?.department || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
    favoriteGenres: Array.isArray(user?.favoriteGenres) ? user.favoriteGenres : [],
  };
}

function validateProfile(values) {
  const errors = {};
  if (values.name.trim().length < 3) {
    errors.name = "Full name must be at least 3 characters.";
  }
  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (values.bio.length > 300) {
    errors.bio = "Bio must be 300 characters or fewer.";
  }
  return errors;
}

function validatePasswordForm(values) {
  const errors = {};
  if (!values.currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }
  if (values.newPassword.length < 8) {
    errors.newPassword = "Use at least 8 characters.";
  } else if (!/[A-Za-z]/.test(values.newPassword) || !/\d/.test(values.newPassword)) {
    errors.newPassword = "Include at least one letter and one number.";
  } else if (values.newPassword === values.currentPassword) {
    errors.newPassword = "New password must differ from current password.";
  }
  if (!values.confirmNewPassword) {
    errors.confirmNewPassword = "Confirm your new password.";
  } else if (values.confirmNewPassword !== values.newPassword) {
    errors.confirmNewPassword = "Passwords don't match.";
  }
  return errors;
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  const { user, saveProfile, updatePassword } = useAuth();

  const [form, setForm] = useState(() => buildFormState(user));
  const [profileErrors, setProfileErrors] = useState({});
  const [profileStatus, setProfileStatus] = useState({ type: "", text: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [pwTouched, setPwTouched] = useState({});
  const [pwServerErrors, setPwServerErrors] = useState({});
  const [pwStatus, setPwStatus] = useState({ type: "", text: "" });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setForm(buildFormState(user));
  }, [user]);

  const initialJson = JSON.stringify(buildFormState(user));
  const isDirty = JSON.stringify(form) !== initialJson;

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (profileStatus.text) setProfileStatus({ type: "", text: "" });
  };

  const toggleGenre = (genre) => {
    setForm((prev) => {
      const exists = prev.favoriteGenres.includes(genre);
      const next = exists
        ? prev.favoriteGenres.filter((g) => g !== genre)
        : [...prev.favoriteGenres, genre].slice(0, 8);
      return { ...prev, favoriteGenres: next };
    });
    if (profileStatus.text) setProfileStatus({ type: "", text: "" });
  };

  const handleReset = () => {
    setForm(buildFormState(user));
    setProfileErrors({});
    setProfileStatus({ type: "", text: "" });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errors = validateProfile(form);
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      setProfileStatus({
        type: "error",
        text: "Please fix the highlighted profile fields.",
      });
      return;
    }

    setSavingProfile(true);
    setProfileStatus({ type: "", text: "" });
    try {
      const data = await saveProfile(form);
      setProfileStatus({
        type: "success",
        text: data.message || "Profile updated successfully.",
      });
      setProfileErrors({});
    } catch (error) {
      setProfileErrors(error.errors || {});
      setProfileStatus({
        type: "error",
        text: error.message || "Could not save your profile changes.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const pwClientErrors = validatePasswordForm(pwForm);
  const visiblePwError = (field) => {
    if (pwServerErrors[field]) return pwServerErrors[field];
    return pwTouched[field] ? pwClientErrors[field] : undefined;
  };

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm((prev) => ({ ...prev, [name]: value }));
    if (pwServerErrors[name]) {
      setPwServerErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (pwStatus.text) setPwStatus({ type: "", text: "" });
  };

  const handlePwBlur = (e) => {
    const { name } = e.target;
    setPwTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwTouched({
      currentPassword: true,
      newPassword: true,
      confirmNewPassword: true,
    });
    setPwStatus({ type: "", text: "" });
    setPwServerErrors({});

    if (Object.keys(pwClientErrors).length > 0) return;

    setSavingPassword(true);
    try {
      const data = await updatePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setPwTouched({});
      setPwStatus({
        type: "success",
        text: data.message || "Password updated successfully.",
      });
    } catch (error) {
      setPwServerErrors(error.errors || {});
      setPwStatus({
        type: "error",
        text: error.message || "Could not update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  const roleInfo = ROLE_DETAILS[user?.role] || ROLE_DETAILS.student;

  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile-main">
        <div className="profile-hero">
          <p className="profile-eyebrow">Member workspace</p>
          <h1>
            Your library <em>profile.</em>
          </h1>
          <p className="profile-subtitle">
            Keep your academic details, subject interests, and account security up
            to date.
          </p>
        </div>

        <div className="profile-grid">
          <aside className="profile-summary-card">
            <div className="profile-summary-banner">
              <div className="profile-avatar">{getInitials(user?.name)}</div>
              <h2 className="profile-summary-name">{user?.name}</h2>
              <p className="profile-summary-email">{user?.email}</p>
              <span className="profile-summary-badge">{user?.role}</span>
            </div>

            <div className="profile-summary-body">
              <ul className="profile-meta-list">
                <li className="profile-meta-item">
                  <span className="profile-meta-label">{roleInfo.idLabel}</span>
                  <span className="profile-meta-value">
                    {user?.universityId || "Not set"}
                  </span>
                </li>
                <li className="profile-meta-item">
                  <span className="profile-meta-label">Department</span>
                  <span className="profile-meta-value">
                    {user?.department || "Not set"}
                  </span>
                </li>
                <li className="profile-meta-item">
                  <span className="profile-meta-label">Phone</span>
                  <span className="profile-meta-value">
                    {user?.phone || "Not set"}
                  </span>
                </li>
                <li className="profile-meta-item">
                  <span className="profile-meta-label">Member since</span>
                  <span className="profile-meta-value">{memberSince}</span>
                </li>
              </ul>

              <div className="profile-role-box">
                <h3>{roleInfo.accessTitle}</h3>
                <p>{roleInfo.summary}</p>
              </div>
            </div>
          </aside>

          <div className="profile-panels">
            <section className="profile-card">
              <div className="profile-card-head">
                <h2>Personal &amp; Academic Information</h2>
                <p>Update your contact details and preferred library topics.</p>
              </div>

              {profileStatus.text && (
                <p
                  className={`profile-banner profile-banner-${profileStatus.type}`}
                  role="status"
                >
                  {profileStatus.text}
                </p>
              )}

              <form onSubmit={handleProfileSubmit} noValidate>
                <div className="profile-form-grid">
                  <AuthField
                    prefix="profile"
                    label="Full name"
                    name="name"
                    icon="user"
                    type="text"
                    value={form.name}
                    onChange={handleFieldChange}
                    error={profileErrors.name}
                  />

                  <AuthField
                    prefix="profile"
                    label="Email address"
                    name="email"
                    icon="mail"
                    type="email"
                    value={form.email}
                    onChange={handleFieldChange}
                    error={profileErrors.email}
                  />

                  <AuthField
                    prefix="profile"
                    label={roleInfo.idLabel}
                    name="universityId"
                    icon="idCard"
                    type="text"
                    placeholder="e.g. 20240142"
                    value={form.universityId}
                    onChange={handleFieldChange}
                    error={profileErrors.universityId}
                  />

                  <AuthField
                    prefix="profile"
                    label="Department"
                    name="department"
                    icon="building"
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={form.department}
                    onChange={handleFieldChange}
                    error={profileErrors.department}
                  />

                  <AuthField
                    prefix="profile"
                    label="Phone number"
                    name="phone"
                    icon="phone"
                    type="tel"
                    placeholder="+20 100 000 0000"
                    value={form.phone}
                    onChange={handleFieldChange}
                    error={profileErrors.phone}
                  />

                  <div className="profile-field profile-field-full">
                    <label htmlFor="bio">Reading bio &amp; research notes</label>
                    <textarea
                      id="bio"
                      name="bio"
                      className={
                        profileErrors.bio
                          ? "profile-textarea profile-textarea-invalid"
                          : "profile-textarea"
                      }
                      placeholder="Share your study focus or topics you look for in the library..."
                      value={form.bio}
                      onChange={handleFieldChange}
                      maxLength={300}
                    />
                    <p
                      className={
                        profileErrors.bio
                          ? "profile-message profile-message-error"
                          : "profile-message"
                      }
                    >
                      {profileErrors.bio || `${form.bio.length}/300 characters`}
                    </p>
                  </div>

                  <div className="profile-field profile-field-full">
                    <label>Preferred library subjects</label>
                    <div className="profile-chips">
                      {SUBJECT_OPTIONS.map((subject) => {
                        const active = form.favoriteGenres.includes(subject);
                        return (
                          <button
                            key={subject}
                            type="button"
                            className={
                              active
                                ? "profile-chip profile-chip-active"
                                : "profile-chip"
                            }
                            onClick={() => toggleGenre(subject)}
                            aria-pressed={active}
                          >
                            {active && (
                              <Icon name="check" className="profile-icon" />
                            )}
                            {subject}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-btn-secondary"
                    onClick={handleReset}
                    disabled={!isDirty || savingProfile}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="profile-btn-primary"
                    disabled={!isDirty || savingProfile}
                  >
                    {savingProfile ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </section>

            <section className="profile-card">
              <div className="profile-card-head">
                <h2>Account Security</h2>
                <p>Change your password to keep your Smart Library account secure.</p>
              </div>

              {pwStatus.text && (
                <p
                  className={`profile-banner profile-banner-${pwStatus.type}`}
                  role="status"
                >
                  {pwStatus.text}
                </p>
              )}

              <form onSubmit={handlePasswordSubmit} noValidate>
                <div className="profile-form-grid">
                  <div className="profile-field-full">
                    <AuthPasswordField
                      prefix="profile"
                      label="Current password"
                      name="currentPassword"
                      autoComplete="current-password"
                      placeholder="Enter current password"
                      value={pwForm.currentPassword}
                      onChange={handlePwChange}
                      onBlur={handlePwBlur}
                      error={visiblePwError("currentPassword")}
                    />
                  </div>

                  <AuthPasswordField
                    prefix="profile"
                    label="New password"
                    name="newPassword"
                    placeholder="At least 8 characters"
                    hint="Include at least one letter and one number."
                    value={pwForm.newPassword}
                    onChange={handlePwChange}
                    onBlur={handlePwBlur}
                    error={visiblePwError("newPassword")}
                  />

                  <AuthPasswordField
                    prefix="profile"
                    label="Confirm new password"
                    name="confirmNewPassword"
                    placeholder="Re-enter new password"
                    value={pwForm.confirmNewPassword}
                    onChange={handlePwChange}
                    onBlur={handlePwBlur}
                    error={visiblePwError("confirmNewPassword")}
                  />
                </div>

                <div className="profile-actions">
                  <button
                    type="submit"
                    className="profile-btn-primary"
                    disabled={savingPassword}
                  >
                    {savingPassword ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
