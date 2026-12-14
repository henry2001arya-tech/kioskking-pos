import React, { useState } from "react";
import { Trophy, User, Phone, Calendar } from "lucide-react";

export default function RegisterCard({
  score = 0,
  saving = false,
  onSave,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");

  const handleSubmit = () => {
    const day = Number(birthDay);
    const month = Number(birthMonth);

    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }

    if (!phone.trim()) {
      alert("Please enter your mobile number");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10 digit mobile number");
      return;
    }

    if (!Number.isInteger(day) || day < 1 || day > 31) {
      alert("Please enter a valid birth day");
      return;
    }

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      alert("Please enter a valid birth month");
      return;
    }

    onSave?.({
        name: name.trim(),
        phone,
        birthDay: Number(birthDay),
        birthMonth: Number(birthMonth),
    });
  };

  return (
    <div className="rounded-[28px] bg-white shadow-2xl overflow-hidden">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">

        <div className="flex items-center gap-3">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
            <Trophy size={30} />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80">
              KIOSKKING GAME ZONE
            </p>

            <h2 className="text-3xl font-black">
              Join Leaderboard
            </h2>
          </div>

        </div>

      </div>

      <div className="p-6">

        {/* Score */}
        <div className="mb-6 rounded-2xl bg-orange-50 border border-orange-100 p-5 text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Your Score
          </p>

          <p className="mt-2 text-5xl font-black text-orange-600">
            {score}
          </p>

        </div>

        {/* Name */}
        <div className="mb-4">

          <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-700">
            <User size={18} />
            Name
          </label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500"
          />

        </div>

        {/* Phone */}
        <div className="mb-4">

          <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-700">
            <Phone size={18} />
            Mobile Number
          </label>

          <input
            type="tel"
            maxLength={10}
            placeholder="9876543210"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, ""))
            }
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500"
          />

        </div>

        {/* Birthday */}
        <div className="mb-6">

          <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-700">
            <Calendar size={18} />
            Birthday
          </label>

          <div className="grid grid-cols-2 gap-3">

            <input
              type="number"
              min="1"
              max="31"
              placeholder="Day"
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500"
            />

            <input
              type="number"
              min="1"
              max="12"
              placeholder="Month"
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500"
            />

          </div>

        </div>

        <button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full rounded-2xl bg-orange-500 py-4 text-lg font-black text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {saving ? "Saving..." : "Save & Continue"}
        </button>

      </div>

    </div>
  );
}