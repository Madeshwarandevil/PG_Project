import ProfileForm from '../ProfileForm'

function ProfileSection({
  details,
  isEditingProfile,
  onStartEdit,
  onCancelEdit,
  onSaveProfile,
}) {
  return (
    <section className="rounded-[30px] border border-sky-100 bg-white/85 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] backdrop-blur-lg md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
            Participant Profile
          </p>
          <h2 className="mt-2 mb-0 text-2xl text-slate-900">Profile Update</h2>
        </div>
        {!isEditingProfile && (
          <button
            type="button"
            onClick={onStartEdit}
            className="rounded-2xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 transition hover:bg-sky-50"
          >
            Update Profile
          </button>
        )}
      </div>

      {isEditingProfile && (
        <ProfileForm
          initialDetails={details}
          submitLabel="Save Profile"
          onSubmit={onSaveProfile}
          onCancel={onCancelEdit}
        />
      )}
    </section>
  )
}

export default ProfileSection
