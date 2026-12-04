import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

function PageFrame({ stageLabel, title, applicantName, roast, roastKey, onTempSkip, children }) {
  return (
    <div className="max-w-[780px] mx-auto space-y-4">
      <div
        key={roastKey}
        className={`w-full bg-black text-[#ffe600] border-4 border-black rounded-xl px-4 py-3 shadow-[6px_6px_0px_#18d2ff] ${
          roastKey > 0 ? 'animate-rage-shake' : ''
        }`}
      >
        <div className="flex items-start gap-2.5">
          <span className="font-jetbrains-mono text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#ff4fd8] text-black shrink-0 mt-0.5">
            SUPERVISOR
          </span>
          <p className="font-space-grotesk font-bold text-sm sm:text-base leading-snug">
            “{roast}”
          </p>
        </div>
      </div>

      <div className="prd-login-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b-4 border-black">
          <div>
            <span className="font-jetbrains-mono text-[11px] font-extrabold uppercase tracking-widest bg-black text-[#2ee56b] px-2 py-0.5 rounded">
              {stageLabel}
            </span>
            <h2 className="font-space-grotesk text-xl sm:text-2xl font-extrabold text-black mt-1.5">
              {title}
            </h2>
          </div>
          <span className="font-jetbrains-mono text-xs font-bold bg-[#ffe600] text-black px-3 py-1 rounded border-2 border-black shadow-[3px_3px_0_#000]">
            Applicant: {applicantName}
          </span>
        </div>

        <div className="mt-5">{children}</div>

        {onTempSkip && (
          <div className="mt-6 pt-3 border-t-2 border-black/30 flex justify-end">
            <button
              type="button"
              onClick={onTempSkip}
              className="px-3 py-1.5 font-jetbrains-mono text-xs font-bold border-2 border-dashed border-black bg-[#ffe600] hover:bg-yellow-300 text-black rounded shadow-[2px_2px_0_#000] cursor-pointer"
            >
              Temp Skip Page →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
 * SPONSORED AD INTERMISSION (BETWEEN SOLAR SYSTEM & MOBILE NUMBER)
 * - Appears unexpectedly when the user clicks "Proceed to Phone Verification".
 * - Pure, meaningful sponsored ad with fake "×" decoys, fake hair, and a
 *   camouflaged real close button. No leaky pump.
 * ========================================================================= */
export function StepAudioVirusTrap({ applicantName = 'Applicant', onComplete, triggerInsult }) {
  const [roast, setRoast] = useState(
    `Surprise sponsored intermission, ${applicantName}! Close this totally legitimate ad to reach Phone Verification.`
  );
  const [roastKey, setRoastKey] = useState(0);

  const [adOpen, setAdOpen] = useState(true);
  const [decoyPopups, setDecoyPopups] = useState([]);

  const emitRoast = (msg) => {
    setRoast(msg);
    setRoastKey((k) => k + 1);
    triggerInsult('Sponsored Ad Intermission', { countError: false, silent: true, customText: msg });
  };

  useEffect(() => {
    if (adOpen) {
      audioEngine.startAdAlarmLoop();
    } else {
      audioEngine.stopAdAlarmLoop();
    }
  }, [adOpen]);

  useEffect(() => {
    return () => {
      audioEngine.stopAdAlarmLoop();
    };
  }, []);

  const decoyMessages = [
    'NICE TRY! DECOY × CLICKED!',
    'OFFER EXTENDED FOR 99 MORE YEARS!',
    'WHY ARE YOU WIPING YOUR SCREEN?',
    'VERIFY HUMANITY! DO MATHS STUDY!',
    'WRONG × AGAIN, GENIUS!',
  ];

  const handleDecoyClose = (corner) => {
    audioEngine.startAdAlarmLoop();
    audioEngine.playKeyBetrayalBuzz();
    setDecoyPopups((prev) => [
      ...prev.slice(-5),
      {
        id: Date.now() + Math.random(),
        msg: decoyMessages[prev.length % decoyMessages.length],
        top: 18 + ((prev.length * 25) % 105),
        left: 20 + ((prev.length * 42) % 165),
      },
    ]);
    emitRoast(`That ${corner} "×" is a decoy, ${applicantName}! Look in the dark corners for the real close button.`);
  };

  const handleRealClose = () => {
    setAdOpen(false);
    audioEngine.stopAdAlarmLoop();
    audioEngine.playMortarSpark(true);
    emitRoast(`Ad dismissed, ${applicantName}! Proceeding to Phone Verification.`);
  };

  const handleAdCta = () => {
    audioEngine.playKeyBetrayalBuzz();
    emitRoast(`You actually clicked the ad CTA, ${applicantName}? Verify humanity, do maths study!`);
  };

  return (
    <PageFrame
      stageLabel="SPONSORED INTERMISSION — PLEASE WAIT"
      title="A Word From Our Totally Legitimate Sponsor"
      applicantName={applicantName}
      roast={roast}
      roastKey={roastKey}
      onTempSkip={() => {
        audioEngine.stopAdAlarmLoop();
        onComplete();
      }}
    >
      <div className="space-y-5">
        {adOpen ? (
          <div className="relative bg-neutral-900 text-white border-[4px] border-[#ff3b3b] rounded-xl p-7 shadow-[6px_6px_0_#000] min-h-[270px] overflow-hidden">
            <button
              type="button"
              onClick={() => handleDecoyClose('top-left')}
              className="absolute top-2 left-2 w-7 h-7 bg-[#ff3b3b] text-white font-black text-base border-2 border-white rounded cursor-pointer z-10"
            >
              ×
            </button>
            <button
              type="button"
              onClick={() => handleDecoyClose('top-right')}
              className="absolute top-2 right-2 w-7 h-7 bg-[#ff3b3b] text-white font-black text-base border-2 border-white rounded cursor-pointer z-10"
            >
              ×
            </button>
            <button
              type="button"
              onClick={() => handleDecoyClose('bottom-right')}
              className="absolute bottom-2 right-2 w-7 h-7 bg-[#ff3b3b] text-white font-black text-base border-2 border-white rounded cursor-pointer z-10"
            >
              ×
            </button>

            {/* Fake curved hair strand layered on top */}
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
              viewBox="0 0 400 220"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 85 24 Q 175 110 245 78 T 335 156"
                stroke="#09090b"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.92"
              />
              <path
                d="M 86 25 Q 176 111 246 79 T 336 157"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="0.6"
                strokeLinecap="round"
              />
            </svg>

            <div className="text-center pt-4 space-y-3 relative z-0">
              <div className="inline-block bg-[#ffe600] text-black font-jetbrains-mono text-xs font-black px-3 py-1 rounded uppercase">
                SPONSORED ADVERTISEMENT • LIMITED OFFER
              </div>
              <h3 className="font-space-grotesk text-xl sm:text-2xl font-extrabold text-[#18d2ff]">
                HAMSTER PRO+™ FAST-TRACK MEMBERSHIP
              </h3>
              <p className="font-jetbrains-mono text-xs text-neutral-200 max-w-md mx-auto leading-relaxed">
                Tired of rotary dials, math CAPTCHAs, and emotional regret? Upgrade to{' '}
                <strong>Hamster Pro+™</strong> today for just <strong>$999.99/month</strong> and receive
                absolutely zero shortcuts, plus a complimentary sticker!
              </p>
              <button
                type="button"
                onClick={handleAdCta}
                className="px-5 py-2 bg-[#2ee56b] hover:bg-emerald-400 text-black font-space-grotesk text-xs font-extrabold uppercase rounded-lg border-2 border-white shadow-[3px_3px_0_#ffe600] cursor-pointer"
              >
                Claim Fake Discount Now →
              </button>
              <p className="font-jetbrains-mono text-[10px] text-neutral-400 pt-1">
                (Tip: The three red × buttons are decoys. Find the real exit to continue to your phone number.)
              </p>
            </div>

            {decoyPopups.map((p) => (
              <div
                key={p.id}
                style={{ top: `${p.top}px`, left: `${p.left}px` }}
                className="absolute z-10 bg-[#ffe600] text-black border-2 border-black px-2.5 py-1.5 rounded shadow-[3px_3px_0_#000] font-jetbrains-mono text-[10px] font-extrabold"
              >
                {p.msg}
              </div>
            ))}

            {/* Camouflaged dark-gray real close word in bottom-left */}
            <button
              type="button"
              onClick={handleRealClose}
              className="absolute bottom-2 left-2.5 text-[10px] font-jetbrains-mono text-[#52525b] hover:text-[#71717a] cursor-pointer z-10"
            >
              close
            </button>
          </div>
        ) : (
          <div className="bg-[#2ee56b] border-[3px] border-black rounded-xl p-4 font-jetbrains-mono text-xs font-bold text-black">
            ✓ Sponsored Advertisement Closed. You may now continue to Phone Verification.
          </div>
        )}

        <button
          type="button"
          disabled={adOpen}
          onClick={() => {
            audioEngine.stopAdAlarmLoop();
            onComplete();
          }}
          className="w-full py-3 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#ffe600] disabled:bg-neutral-300 disabled:text-neutral-500 rounded-xl border-2 border-black cursor-pointer"
        >
          {!adOpen ? 'Continue to Phone Verification →' : 'Close the Sponsored Ad to Continue'}
        </button>
      </div>
    </PageFrame>
  );
}

/* =========================================================================
 * COMBINED LONG DETAILS FORM PAGE (STAGE 7 / 7)
 * Combines: Moving Goalposts Password, Chaos Country, 7s Auto-Clear Form,
 * +7/-3 Math Target 42, Speed-Limit Terms, Inverted Cursor, & Invisible Button
 * ========================================================================= */
function SectionCard({ number, title, done, children }) {
  return (
    <section
      className={`border-[3px] border-black rounded-xl p-5 shadow-[5px_5px_0_#000] space-y-3 transition-colors ${
        done ? 'bg-[#dcfce7]' : 'bg-white/95'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-black/20">
        <h3 className="font-space-grotesk text-base sm:text-lg font-extrabold text-black">
          {number}. {title}
        </h3>
        <span
          className={`font-jetbrains-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded border-2 border-black ${
            done ? 'bg-[#2ee56b] text-black' : 'bg-[#ffe600] text-black'
          }`}
        >
          {done ? '✓ COMPLETED' : 'REQUIRED'}
        </span>
      </div>
      {children}
    </section>
  );
}

function sumDigitsInString(str) {
  return (str.match(/\d/g) || []).reduce((acc, ch) => acc + Number(ch), 0);
}

const sortBySecondLetter = (arr) =>
  [...arr].sort((a, b) => {
    const sA = (a[1] || a[0]).toLowerCase();
    const sB = (b[1] || b[0]).toLowerCase();
    return sA !== sB ? sA.localeCompare(sB) : a.localeCompare(b);
  });

const CHAOS_COUNTRIES = sortBySecondLetter([
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia',
  'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belgium', 'Belize',
  'Bhutan', 'Bolivia', 'Brazil', 'Bulgaria', 'Cambodia', 'Cameroon', 'Canada', 'Chile', 'China',
  'Colombia', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czechia', 'Denmark', 'Ecuador', 'Egypt',
  'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Georgia', 'Germany', 'Ghana', 'Greece',
  'Guatemala', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq',
  'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait',
  'Laos', 'Latvia', 'Lebanon', 'Libya', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malaysia',
  'Maldives', 'Malta', 'Mexico', 'Monaco', 'Mongolia', 'Morocco', 'Myanmar', 'Nepal',
  'Netherlands', 'New Zealand', 'Nigeria', 'North Korea', 'Norway', 'Oman', 'Pakistan', 'Panama',
  'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia',
  'Saudi Arabia', 'Senegal', 'Serbia', 'Singapore', 'Slovakia', 'Slovenia', 'South Africa',
  'South Korea', 'Spain', 'Sri Lanka', 'Sudan', 'Sweden', 'Switzerland', 'Syria', 'Taiwan',
  'Tanzania', 'Thailand', 'Tunisia', 'Turkey', 'Uganda', 'Ukraine', 'United Arab Emirates',
  'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Venezuela', 'Vietnam', 'Yemen',
  'Zambia', 'Zimbabwe',
]);

const STATES_BY_COUNTRY = {
  India: sortBySecondLetter([
    'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  ]),
  'United States': sortBySecondLetter([
    'Alabama', 'Alaska', 'Arizona', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas',
    'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Tennessee', 'Texas',
    'Utah', 'Virginia', 'Washington', 'Wisconsin',
  ]),
};

const DISTRICTS_BY_STATE = {
  Maharashtra: sortBySecondLetter(['Ahmednagar', 'Aurangabad', 'Kolhapur', 'Mumbai Suburban', 'Nagpur', 'Nashik', 'Pune', 'Satara', 'Solapur', 'Thane']),
  Karnataka: sortBySecondLetter(['Ballari', 'Belagavi', 'Bengaluru Urban', 'Dakshina Kannada', 'Dharwad', 'Kalaburagi', 'Mysuru', 'Shivamogga', 'Tumakuru', 'Udupi']),
  Delhi: sortBySecondLetter(['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North West Delhi', 'Shahdara', 'South Delhi', 'South West Delhi', 'West Delhi']),
  'Tamil Nadu': sortBySecondLetter(['Chennai', 'Coimbatore', 'Erode', 'Kanchipuram', 'Madurai', 'Salem', 'Thanjavur', 'Tiruchirappalli', 'Tirunelveli', 'Vellore']),
  'Uttar Pradesh': sortBySecondLetter(['Agra', 'Aligarh', 'Bareilly', 'Ghaziabad', 'Gorakhpur', 'Kanpur Nagar', 'Lucknow', 'Meerut', 'Prayagraj', 'Varanasi']),
  Gujarat: sortBySecondLetter(['Ahmedabad', 'Anand', 'Bhavnagar', 'Gandhinagar', 'Jamnagar', 'Junagadh', 'Kutch', 'Rajkot', 'Surat', 'Vadodara']),
  'West Bengal': sortBySecondLetter(['Bankura', 'Birbhum', 'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Kolkata', 'Murshidabad', 'Nadia', 'North 24 Parganas']),
  Rajasthan: sortBySecondLetter(['Ajmer', 'Alwar', 'Bikaner', 'Jaipur', 'Jaisalmer', 'Jodhpur', 'Kota', 'Sikar', 'Udaipur']),
  Kerala: sortBySecondLetter(['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Thiruvananthapuram']),
  Telangana: sortBySecondLetter(['Adilabad', 'Hyderabad', 'Karimnagar', 'Khammam', 'Mahabubnagar', 'Medak', 'Nalgonda', 'Nizamabad', 'Rangareddy', 'Warangal']),
  California: sortBySecondLetter(['Alameda County', 'Contra Costa County', 'Fresno County', 'Los Angeles County', 'Orange County', 'Riverside County', 'Sacramento County', 'San Diego County', 'San Francisco County', 'Santa Clara County']),
  Texas: sortBySecondLetter(['Bexar County', 'Collin County', 'Dallas County', 'Denton County', 'El Paso County', 'Fort Bend County', 'Harris County', 'Hidalgo County', 'Tarrant County', 'Travis County']),
  'New York': sortBySecondLetter(['Albany County', 'Bronx County', 'Erie County', 'Kings County', 'Monroe County', 'Nassau County', 'New York County', 'Queens County', 'Suffolk County', 'Westchester County']),
  Florida: sortBySecondLetter(['Broward County', 'Duval County', 'Hillsborough County', 'Lee County', 'Miami-Dade County', 'Orange County', 'Palm Beach County', 'Pinellas County', 'Polk County', 'Sarasota County']),
  Illinois: sortBySecondLetter(['Champaign County', 'Cook County', 'DuPage County', 'Kane County', 'Lake County', 'McHenry County', 'Peoria County', 'Sangamon County', 'Will County', 'Winnebago County']),
  Washington: sortBySecondLetter(['Benton County', 'Clark County', 'King County', 'Kitsap County', 'Pierce County', 'Snohomish County', 'Spokane County', 'Thurston County', 'Whatcom County', 'Yakima County']),
};

function getDistrictsForState(state) {
  if (!state) return [];
  if (DISTRICTS_BY_STATE[state]) return DISTRICTS_BY_STATE[state];
  return sortBySecondLetter([
    `${state} Central District`,
    `${state} North District`,
    `${state} South District`,
    `${state} East District`,
    `${state} West District`,
    `${state} Metro County`,
  ]);
}

const LEGAL_SECTIONS = Array.from({ length: 15 }, (_, i) => {
  const quips = [
    'You hereby surrender all expectations of a pleasant user interface, ergonomic layout, or reasonable font sizing for the remainder of your natural digital existence.',
    'Scrolling too fast proves you have the attention span of a caffeinated goldfish and immediately voids your right to complain about our meticulous bureaucratic standards.',
    'The Hindustan Administration Ministry for Systematic Torture & Emotional Regret reserves the unconditional right to judge your posture, blinking cadence, and math skills through pure intuition.',
    'Any complaint, appeal, or passive-aggressive feedback filed against this portal will be printed on recycled sandpaper and fed directly to our senior office hamster during lunch.',
    'Your personal data, hopes, dreams, and failed CAPTCHA attempts will be stored on a damp sticky note underneath a lukewarm coffee mug in an undisclosed basement.',
    'By reading this far without throwing your mouse across the room, you legally admit that you actually enjoy suffering and voluntarily consent to verify humanity and do maths study.',
  ];
  const filler =
    'Furthermore, pursuant to Sub-Clause 99-B of the Interplanetary Bureaucracy Act, the Applicant acknowledges that every pixel scrolled above 50px per tick constitutes reckless endangerment of legal comprehension, triggering an immediate reset to Paragraph 1 without prior notice. Please verify humanity, do maths study, and continue scrolling carefully.';
  return `Section ${i + 1}. ${quips[i % quips.length]} ${filler}`;
});

function SectionMovingGoalposts({ applicantName, done, onDone, emitRoast }) {
  const [pw, setPw] = useState('');
  const [unlocked, setUnlocked] = useState(1);

  const rules = [
    { id: 1, label: 'Level 1: At least 6 characters', test: (v) => v.length >= 6 },
    { id: 2, label: 'Level 2: Include at least one digit (0–9)', test: (v) => /\d/.test(v) },
    { id: 3, label: 'Level 3: Digits must sum to exactly 15', test: (v) => sumDigitsInString(v) === 15 },
    { id: 4, label: 'Level 4: Include an uppercase Roman numeral (I, V, or X)', test: (v) => /[IVX]/.test(v) },
    { id: 5, label: 'Level 5: Ban the letter "e" (uppercase or lowercase)', test: (v) => v.length > 0 && !/e/i.test(v) },
    { id: 6, label: 'Level 6: Must include "plz"', test: (v) => /plz/i.test(v) },
    { id: 7, label: 'Level 7: Include a special symbol (!, @, #, $, %, or *)', test: (v) => /[!@#$%*]/.test(v) },
    { id: 8, label: 'Level 8: Include a valid month abbreviation without "e" (jan, mar, apr, may, jul, aug, oct, nov)', test: (v) => /(jan|mar|apr|may|jul|aug|oct|nov)/i.test(v) },
    { id: 9, label: 'Level 9: Must include "ham" (all hail the hamster)', test: (v) => /ham/i.test(v) },
    { id: 10, label: 'Level 10: Minimum length 16 characters', test: (v) => v.length >= 16 },
    { id: 11, label: 'Level 11: Zero spaces allowed', test: (v) => v.length > 0 && !/\s/.test(v) },
  ];

  const handleChange = (val) => {
    if (done) return;
    setPw(val);
    const visiblePass = rules.slice(0, unlocked).every((r) => r.test(val));
    if (visiblePass && unlocked < rules.length) {
      const next = unlocked + 1;
      setUnlocked(next);
      audioEngine.playDodgeChirp();
      emitRoast(`Nice job passing Level ${unlocked}, ${applicantName}! Oops, here's Level ${next}. Verify humanity, do maths study!`);
    }
  };

  const allPass = unlocked === rules.length && rules.every((r) => r.test(pw));

  return (
    <SectionCard number="3" title="Account Security Passphrase (11 Escalating Levels)" done={done}>
      <p className="font-jetbrains-mono text-xs text-neutral-700 font-bold">
        Create a permanent account passphrase that satisfies all {unlocked} / {rules.length} active Ministry security levels.
      </p>
      <input
        type="text"
        value={pw}
        disabled={done}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Create your clearance passphrase..."
        autoComplete="off"
        className="w-full px-3 py-2.5 font-jetbrains-mono text-sm font-bold bg-white border-2 border-black rounded-lg disabled:opacity-70"
      />
      <ul className="space-y-1.5">
        {rules.slice(0, unlocked).map((r) => {
          const ok = r.test(pw);
          return (
            <li
              key={r.id}
              className={`font-jetbrains-mono text-xs font-bold px-3 py-1.5 rounded border-2 border-black ${
                ok ? 'bg-[#2ee56b] text-black' : 'bg-red-100 text-red-700'
              }`}
            >
              {ok ? '✓' : '✗'} {r.label}
            </li>
          );
        })}
      </ul>
      {!done && (
        <button
          type="button"
          disabled={!allPass}
          onClick={() => {
            audioEngine.playMortarSpark(true);
            onDone();
          }}
          className="w-full py-2.5 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#ffe600] disabled:bg-neutral-300 disabled:text-neutral-500 rounded-lg border-2 border-black cursor-pointer"
        >
          {allPass ? 'Save Account Passphrase ✓' : 'Satisfy All 11 Password Levels to Save'}
        </button>
      )}
    </SectionCard>
  );
}

function SectionChaosCountry({ applicantName, done, onDone, emitRoast }) {
  const [country, setCountry] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');

  const availableStates = STATES_BY_COUNTRY[country] || [];
  const availableDistricts = getDistrictsForState(stateVal);

  const handleCountryChange = (val) => {
    setCountry(val);
    setStateVal('');
    setDistrict('');
  };

  const handleStateChange = (val) => {
    setStateVal(val);
    setDistrict('');
  };

  const handleConfirm = () => {
    if (done) return;
    if (country !== 'India' && country !== 'United States') {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`"${country || 'Empty'}" is not an eligible jurisdiction, ${applicantName}! Hint: pick India or United States (sorted by 2nd letter).`);
      return;
    }
    if (!stateVal || !district) {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`Select BOTH your State and District, ${applicantName}! Half-baked addresses are rejected.`);
      return;
    }
    audioEngine.playMortarSpark(true);
    onDone({ country, state: stateVal, district });
  };

  return (
    <SectionCard number="2" title="Legal Country, State & District of Residence" done={done}>
      <p className="font-space-grotesk text-sm font-bold text-black">
        Select <strong>India</strong> or <strong>United States</strong> ({CHAOS_COUNTRIES.length} countries), then pick your <strong>State</strong> and <strong>District</strong> (all chaos-sorted by 2nd letter, zero search):
      </p>
      <div className="space-y-2.5">
        <select
          value={country}
          disabled={done}
          onChange={(e) => handleCountryChange(e.target.value)}
          className="w-full px-3 py-2.5 font-jetbrains-mono text-sm font-bold bg-white border-2 border-black rounded-lg disabled:opacity-70"
        >
          <option value="">-- 1. Select Country ({CHAOS_COUNTRIES.length} options) --</option>
          {CHAOS_COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={stateVal}
          disabled={done || availableStates.length === 0}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full px-3 py-2.5 font-jetbrains-mono text-sm font-bold bg-white border-2 border-black rounded-lg disabled:opacity-60"
        >
          <option value="">
            {availableStates.length > 0
              ? `-- 2. Select State / Territory (${availableStates.length} options) --`
              : '-- 2. Select India or United States first --'}
          </option>
          {availableStates.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={district}
          disabled={done || availableDistricts.length === 0}
          onChange={(e) => setDistrict(e.target.value)}
          className="w-full px-3 py-2.5 font-jetbrains-mono text-sm font-bold bg-white border-2 border-black rounded-lg disabled:opacity-60"
        >
          <option value="">
            {availableDistricts.length > 0
              ? `-- 3. Select District / County (${availableDistricts.length} options) --`
              : '-- 3. Select a State first --'}
          </option>
          {availableDistricts.map((dist) => (
            <option key={dist} value={dist}>
              {dist}
            </option>
          ))}
        </select>
      </div>
      {!done && (
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-2.5 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#ffe600] rounded-lg border-2 border-black cursor-pointer"
        >
          Confirm Country, State &amp; District ✓
        </button>
      )}
    </SectionCard>
  );
}

function SectionAutoClearForm({ applicantName, done, onDone, emitRoast }) {
  const [form, setForm] = useState({ name: '', email: '', code: '' });
  const [timerMs, setTimerMs] = useState(7000);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active || done) return;
    const iv = setInterval(() => {
      setTimerMs((prev) => {
        if (prev <= 100) {
          setForm({ name: '', email: '', code: '' });
          audioEngine.playHeartbreakTrombone();
          emitRoast(`0.0s! SESSION WIPED! Type faster next time, ${applicantName}!`);
          return 7000;
        }
        return prev - 100;
      });
    }, 100);
    return () => clearInterval(iv);
  }, [active, done, applicantName]);

  const handleNameChange = (val) => {
    if (done) return;
    if (/\d/.test(val)) {
      setForm({ name: '', email: '', code: '' });
      setTimerMs(7000);
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`NUMBER TYPED IN FULL NAME! All fields wiped & timer reset to 7.0s, ${applicantName}!`);
      return;
    }
    setForm((p) => ({ ...p, name: val }));
  };

  const handleLock = () => {
    if (done) return;
    if (!form.name.trim() || !form.email.trim() || !form.code.trim()) {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`Incomplete profile, ${applicantName}. Fill Name, Email, and Recovery Code before the 7s wipe!`);
      return;
    }
    setActive(false);
    audioEngine.playMortarSpark(true);
    onDone({ name: form.name.trim(), email: form.email.trim() });
  };

  return (
    <SectionCard number="1" title="Citizen Identity & Recovery Contact" done={done}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-jetbrains-mono text-xs font-bold text-red-600">
          Security auto-wipe starts on focus (7.0s). Digits in Full Name wipe everything!
        </span>
        <span
          className={`font-jetbrains-mono text-sm font-black px-2.5 py-1 rounded border-2 border-black shrink-0 ${
            done
              ? 'bg-[#2ee56b] text-black'
              : timerMs <= 2500
              ? 'bg-[#ff3b3b] text-white animate-pulse'
              : 'bg-[#ffe600] text-black'
          }`}
        >
          {done ? 'SAVED' : `${(timerMs / 1000).toFixed(1)}s`}
        </span>
      </div>
      <div className="space-y-2.5">
        <input
          type="text"
          value={form.name}
          disabled={done}
          onFocus={() => !done && setActive(true)}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Legal Full Name (letters only, NO digits 0-9)"
          className="w-full px-3 py-2 font-jetbrains-mono text-sm border-2 border-black rounded-lg disabled:opacity-70"
        />
        <input
          type="email"
          value={form.email}
          disabled={done}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          placeholder="Recovery Email Address"
          className="w-full px-3 py-2 font-jetbrains-mono text-sm border-2 border-black rounded-lg disabled:opacity-70"
        />
        <input
          type="text"
          value={form.code}
          disabled={done}
          onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
          placeholder="Emergency Recovery PIN / Code"
          className="w-full px-3 py-2 font-jetbrains-mono text-sm border-2 border-black rounded-lg disabled:opacity-70"
        />
        {!done && (
          <button
            type="button"
            onClick={handleLock}
            className="w-full py-2.5 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#ffe600] rounded-lg border-2 border-black cursor-pointer"
          >
            Save Citizen Profile ✓
          </button>
        )}
      </div>
    </SectionCard>
  );
}

function SectionMathTarget42({ applicantName, done, onDone, emitRoast }) {
  const [val, setVal] = useState(0);

  const applyOp = (next) => {
    if (done) return;
    if (Math.abs(next) > 200) {
      audioEngine.playHeartbreakTrombone();
      setVal(0);
      emitRoast(`RAGE ALERT (${next} > ±200)! Verify humanity, do maths study! Reset to 0, ${applicantName}!`);
      return;
    }
    audioEngine.playProgressChime(2);
    setVal(next);
    if (next === 42) {
      audioEngine.playMortarSpark(true);
      emitRoast(`42 reached! Finally did some maths study, ${applicantName}.`);
    }
  };

  return (
    <SectionCard number="4" title="Humanity & Maths Verification" done={done}>
      <p className="font-jetbrains-mono text-xs font-bold text-neutral-700">
        Verify humanity, do maths study! Prove you can count by reaching exactly <strong>42</strong> using only +7, -3, and ×2 (exceeding ±200 resets to 0).
      </p>
      <div className="font-jetbrains-mono text-4xl font-black text-black bg-[#ffe600] border-[3px] border-black rounded-xl py-3 text-center shadow-[3px_3px_0_#000]">
        {val}
      </div>
      {!done && (
        <>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => applyOp(val + 7)}
              className="px-5 py-2.5 font-jetbrains-mono text-base font-black bg-[#18d2ff] border-2 border-black rounded-lg shadow-[3px_3px_0_#000] cursor-pointer"
            >
              +7
            </button>
            <button
              type="button"
              onClick={() => applyOp(val - 3)}
              className="px-5 py-2.5 font-jetbrains-mono text-base font-black bg-[#ff9eb5] border-2 border-black rounded-lg shadow-[3px_3px_0_#000] cursor-pointer"
            >
              -3
            </button>
            <button
              type="button"
              onClick={() => applyOp(val * 2)}
              className="px-5 py-2.5 font-jetbrains-mono text-base font-black bg-[#ffe600] border-2 border-black rounded-lg shadow-[3px_3px_0_#000] cursor-pointer"
            >
              ×2
            </button>
          </div>
          <button
            type="button"
            disabled={val !== 42}
            onClick={onDone}
            className="w-full py-2.5 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#2ee56b] disabled:bg-neutral-300 disabled:text-neutral-500 rounded-lg border-2 border-black cursor-pointer"
          >
            {val === 42 ? 'Verify Humanity (42) ✓' : 'Reach 42 Exactly to Verify Humanity'}
          </button>
        </>
      )}
    </SectionCard>
  );
}

function SectionSpeedLimitTerms({ applicantName, done, onDone, emitRoast }) {
  const scrollRef = useRef(null);
  const lastTopRef = useRef(0);
  const [readAll, setReadAll] = useState(false);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || readAll || done) return;
    const top = el.scrollTop;
    const delta = Math.abs(top - lastTopRef.current);

    if (delta > 50) {
      el.scrollTop = 0;
      lastTopRef.current = 0;
      audioEngine.playHeartbreakTrombone();
      emitRoast(`SPEEDING TICKET (${Math.round(delta)}px > 50px)! You didn't read, ${applicantName}. Back to Section 1!`);
      return;
    }

    lastTopRef.current = top;
    if (top + el.clientHeight >= el.scrollHeight - 4) {
      setReadAll(true);
      audioEngine.playMortarSpark(true);
      emitRoast(`Impressive patience, ${applicantName}. You read all 15 legal sections like a disciplined snail.`);
    }
  };

  return (
    <SectionCard number="5" title="Ministry Terms & Conditions Agreement" done={done}>
      <p className="font-jetbrains-mono text-xs text-neutral-700 font-bold">
        Read all 15 legal sections carefully. Scrolling faster than 50px per tick resets you to Section 1!
      </p>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-[260px] overflow-y-scroll border-2 border-black rounded bg-neutral-100 px-4 py-3 font-jetbrains-mono text-xs leading-relaxed text-neutral-900 space-y-4"
      >
        {LEGAL_SECTIONS.map((txt, idx) => (
          <p key={idx} className="mb-4">
            {txt}
          </p>
        ))}
      </div>
      {!done && (
        <button
          type="button"
          disabled={!readAll}
          onClick={onDone}
          className="w-full py-2.5 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#2ee56b] disabled:bg-neutral-300 disabled:text-neutral-500 rounded-lg border-2 border-black cursor-pointer"
        >
          {readAll ? 'I Accept All 15 Legal Sections ✓' : 'Scroll Slowly to the Bottom to Accept'}
        </button>
      )}
    </SectionCard>
  );
}

function SectionInvertedCursor({ applicantName, done, onDone, emitRoast }) {
  const arenaRef = useRef(null);
  const btnRef = useRef(null);
  const [fakeCursor, setFakeCursor] = useState({ active: false, x: 200, y: 120 });

  const handleMove = (e) => {
    if (done) return;
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const realX = e.clientX - rect.left;
    const realY = e.clientY - rect.top;
    setFakeCursor({
      active: true,
      x: Math.max(0, Math.min(rect.width, rect.width - realX)),
      y: Math.max(0, Math.min(rect.height, rect.height - realY)),
    });
  };

  const handleClick = () => {
    if (done) return;
    const arena = arenaRef.current;
    const btn = btnRef.current;
    if (!arena || !btn) return;
    const arenaRect = arena.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    const hit =
      fakeCursor.x >= btnRect.left - arenaRect.left &&
      fakeCursor.x <= btnRect.right - arenaRect.left &&
      fakeCursor.y >= btnRect.top - arenaRect.top &&
      fakeCursor.y <= btnRect.bottom - arenaRect.top;

    if (hit) {
      audioEngine.playMortarSpark(true);
      onDone();
    } else {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`Missed! Your RED mirrored cursor didn't touch SIGN & CONFIRM, ${applicantName}. Verify humanity, do maths study!`);
    }
  };

  return (
    <SectionCard number="6" title="Anti-Bot Digital Signature" done={done}>
      <p className="font-jetbrains-mono text-xs font-bold text-neutral-700">
        Prove motor coordination by aligning the <strong>RED mirrored cursor</strong> over SIGN &amp; CONFIRM and clicking.
      </p>
      <div
        ref={arenaRef}
        onMouseMove={handleMove}
        onMouseLeave={() => setFakeCursor((c) => ({ ...c, active: false }))}
        onClick={handleClick}
        className={`relative w-full h-[220px] bg-neutral-950 border-[4px] border-black rounded-xl overflow-hidden select-none shadow-[4px_4px_0_#000] ${
          done ? 'opacity-70 cursor-default' : 'cursor-none'
        }`}
      >
        <button
          ref={btnRef}
          type="button"
          tabIndex={-1}
          className="pointer-events-none absolute top-[28%] left-[64%] px-5 py-2.5 bg-[#2ee56b] text-black font-space-grotesk text-sm font-extrabold border-2 border-white rounded-lg shadow-[3px_3px_0_#18d2ff]"
        >
          {done ? 'SIGNED ✓' : 'SIGN & CONFIRM'}
        </button>

        {!done && fakeCursor.active && (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            style={{ left: `${fakeCursor.x}px`, top: `${fakeCursor.y}px` }}
            className="pointer-events-none absolute -translate-x-1 -translate-y-1 drop-shadow-[0_0_6px_rgba(255,59,59,0.9)]"
            aria-hidden="true"
          >
            <path
              d="M3 2 L3 19 L8 14 L12 22 L15 20.5 L11 12.5 L18 12.5 Z"
              fill="#ff3b3b"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>
        )}
      </div>
    </SectionCard>
  );
}

function SectionInvisibleButton({ applicantName, readyToSubmit, done, onDone, emitRoast }) {
  const btnRef = useRef(null);
  const [misses, setMisses] = useState(0);

  const handleBoxClick = (e) => {
    if (done) return;
    if (!readyToSubmit) {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`Complete Sections 1–6 above before hunting the Final Submit button, ${applicantName}!`);
      return;
    }
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dist = Math.round(
      Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2))
    );
    setMisses((m) => m + 1);
    audioEngine.playKeyBetrayalBuzz();
    emitRoast(
      dist < 75
        ? `Getting WARMER (${dist}px away)! The Final Submit button is right there, ${applicantName}!`
        : `Freezing cold (${dist}px away)! Keep poking the submission zone, ${applicantName}.`
    );
  };

  const handleFound = (e) => {
    e.stopPropagation();
    if (done) return;
    if (!readyToSubmit) {
      audioEngine.playKeyBetrayalBuzz();
      emitRoast(`Nice try, ${applicantName}! Complete Sections 1–6 first before submitting!`);
      return;
    }
    audioEngine.playMortarSpark(true);
    emitRoast(`APPLICATION SUBMITTED after ${misses} blind clicks, ${applicantName}!`);
    onDone(misses);
  };

  return (
    <SectionCard number="7" title="Final Application Submission" done={done}>
      <p className="font-jetbrains-mono text-xs font-bold text-neutral-700">
        {readyToSubmit
          ? `All details verified! Click inside the submission box below to find the invisible "Submit Application" button. (Misses: ${misses})`
          : 'Complete Sections 1–6 above to activate final submission, then locate the invisible Submit button below.'}
      </p>
      <div
        onClick={handleBoxClick}
        className={`relative w-full h-[200px] border-[4px] border-black rounded-xl shadow-[4px_4px_0_#000] select-none ${
          readyToSubmit ? 'bg-neutral-100' : 'bg-neutral-200 opacity-75'
        }`}
      >
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-jetbrains-mono text-xs text-neutral-500">
          {readyToSubmit
            ? '[ Invisible "Submit Application" Button Hidden Here ]'
            : '[ Locked — Complete Sections 1–6 First ]'}
        </span>

        {/* INVISIBLE SUBMIT BUTTON: Fixed at bottom-right corner */}
        <button
          ref={btnRef}
          type="button"
          onClick={handleFound}
          aria-label="Invisible Submit Application Button"
          className={`absolute bottom-6 right-7 w-[156px] h-[42px] rounded-lg font-space-grotesk text-xs font-extrabold transition-all ${
            done
              ? 'opacity-100 bg-[#2ee56b] text-black border-2 border-black shadow-[3px_3px_0_#000] cursor-pointer'
              : 'opacity-0 cursor-default'
          }`}
        >
          {done ? 'SUBMITTED! 🎉' : 'Submit Application'}
        </button>
      </div>
    </SectionCard>
  );
}

export function DetailsGauntletPage({ applicantName = 'Applicant', onComplete, triggerInsult }) {
  const [completed, setCompleted] = useState({
    s1: false,
    s2: false,
    s3: false,
    s4: false,
    s5: false,
    s6: false,
    s7: false,
  });
  const [savedProfile, setSavedProfile] = useState({
    name: applicantName,
    email: '',
    country: '',
    state: '',
    district: '',
    misses: 0,
  });
  const [roast, setRoast] = useState(
    `Final Step, ${applicantName}: fill out your Citizen Registration Form in order (1 → 7). Verify humanity, do maths study!`
  );
  const [roastKey, setRoastKey] = useState(0);

  const emitRoast = (msg) => {
    setRoast(msg);
    setRoastKey((k) => k + 1);
    triggerInsult('Details Form Gauntlet', { countError: false, silent: true, customText: msg });
  };

  const markDone = (key, label) => {
    setCompleted((prev) => {
      const next = { ...prev, [key]: true };
      const count = Object.values(next).filter(Boolean).length;
      if (count === 7) {
        emitRoast(`Registration complete, ${savedProfile.name || applicantName}! Go touch grass immediately.`);
      } else {
        emitRoast(`${label} saved! (${count}/7 completed). Keep going, ${applicantName}.`);
      }
      return next;
    });
  };

  const completedCount = Object.values(completed).filter(Boolean).length;
  const readyToSubmit =
    completed.s1 && completed.s2 && completed.s3 && completed.s4 && completed.s5 && completed.s6;
  const allDone = completedCount === 7;

  return (
    <PageFrame
      stageLabel="STAGE 07 / 08 — CITIZEN REGISTRATION FORM"
      title="Final Citizen Details & Registration Form"
      applicantName={savedProfile.name || applicantName}
      roast={roast}
      roastKey={roastKey}
      onTempSkip={onComplete ? () => onComplete(savedProfile) : null}
    >
      <div className="space-y-6">
        <div className="bg-black text-[#ffe600] border-2 border-black rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-[4px_4px_0_#18d2ff]">
          <span className="font-jetbrains-mono text-xs font-extrabold uppercase">
            Verify Humanity • Do Maths Study • Complete Sections 1–7
          </span>
          <span className="font-jetbrains-mono text-xs font-black bg-[#ffe600] text-black px-3 py-1 rounded">
            {completedCount} / 7 COMPLETED
          </span>
        </div>

        {/* 1. Identity & Recovery Contact */}
        <SectionAutoClearForm
          applicantName={applicantName}
          done={completed.s1}
          onDone={({ name, email }) => {
            setSavedProfile((p) => ({ ...p, name, email }));
            markDone('s1', 'Citizen Profile');
          }}
          emitRoast={emitRoast}
        />

        {/* 2. Legal Country, State & District of Residence */}
        <SectionChaosCountry
          applicantName={savedProfile.name || applicantName}
          done={completed.s2}
          onDone={({ country, state, district }) => {
            setSavedProfile((p) => ({ ...p, country, state, district }));
            markDone('s2', 'Country, State & District');
          }}
          emitRoast={emitRoast}
        />

        {/* 3. Account Security Passphrase */}
        <SectionMovingGoalposts
          applicantName={savedProfile.name || applicantName}
          done={completed.s3}
          onDone={() => markDone('s3', 'Account Passphrase')}
          emitRoast={emitRoast}
        />

        {/* 4. Humanity & Maths Verification */}
        <SectionMathTarget42
          applicantName={savedProfile.name || applicantName}
          done={completed.s4}
          onDone={() => markDone('s4', 'Maths Verification (42)')}
          emitRoast={emitRoast}
        />

        {/* 5. Terms & Conditions */}
        <SectionSpeedLimitTerms
          applicantName={savedProfile.name || applicantName}
          done={completed.s5}
          onDone={() => markDone('s5', 'Terms & Conditions')}
          emitRoast={emitRoast}
        />

        {/* 6. Anti-Bot Digital Signature */}
        <SectionInvertedCursor
          applicantName={savedProfile.name || applicantName}
          done={completed.s6}
          onDone={() => markDone('s6', 'Digital Signature')}
          emitRoast={emitRoast}
        />

        {/* 7. Final Invisible Submit */}
        <SectionInvisibleButton
          applicantName={savedProfile.name || applicantName}
          readyToSubmit={readyToSubmit}
          done={completed.s7}
          onDone={(misses) => {
            const finalProfile = { ...savedProfile, misses };
            setSavedProfile(finalProfile);
            markDone('s7', 'Final Submission');
            if (onComplete) {
              setTimeout(() => onComplete(finalProfile), 650);
            }
          }}
          emitRoast={emitRoast}
        />
      </div>
    </PageFrame>
  );
}

/* =========================================================================
 * STAGE 8 / 8: SARCASTIC SURVIVAL PAGE
 * ========================================================================= */
export function SurvivalPage({
  applicantName = 'Applicant',
  profile = {},
  applicantData = {},
  errors = 0,
  highestTier = 1,
  startTime = Date.now(),
  onResetPortal,
}) {
  const [elapsedSec] = useState(() => Math.max(1, Math.round((Date.now() - startTime) / 1000)));
  const minutes = Math.floor(elapsedSec / 60);
  const seconds = elapsedSec % 60;
  const displayName = profile.name || applicantName;

  const survivalVerdict =
    errors >= 21
      ? 'Grade F-Minus Survivor — Mathematically Questionable, Emotionally Compromised'
      : errors >= 10
      ? 'Stubborn Lab Rat — Survived on Pure Spite Alone'
      : 'Suspiciously Competent — The Hamster Demands a Recount';

  return (
    <PageFrame
      stageLabel="STAGE 08 / 08 — SARCASTIC SURVIVAL CERTIFICATE"
      title="Congratulations? You Actually Survived."
      applicantName={displayName}
      roast={`Against all mathematical odds, ${displayName}, you finished every trap. Please go outside and touch grass immediately.`}
      roastKey={1}
      onTempSkip={null}
    >
      <div className="space-y-5">
        <div className="bg-[#ffe600] border-[4px] border-black rounded-xl p-5 shadow-[6px_6px_0_#000] space-y-2">
          <div className="inline-block bg-black text-[#2ee56b] font-jetbrains-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded uppercase">
            OFFICIAL MINISTRY OF REGRET VERDICT
          </div>
          <h3 className="font-space-grotesk text-xl sm:text-2xl font-extrabold text-black">
            {survivalVerdict}
          </h3>
          <p className="font-jetbrains-mono text-xs text-neutral-800">
            Verify humanity: PASSED (eventually). Do maths study: STILL RECOMMENDED. Total dignity remaining: 0.00%.
          </p>
        </div>

        <div className="bg-white/95 border-[3px] border-black rounded-xl p-5 shadow-[5px_5px_0_#000] space-y-3">
          <h4 className="font-space-grotesk text-base font-extrabold text-black border-b-2 border-black/20 pb-2">
            Citizen Torture Dossier &amp; Registration Receipt
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-jetbrains-mono text-xs text-black">
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Applicant:</strong> {displayName}
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Recovery Email:</strong> {profile.email || applicantData.email || 'redacted@hamster.gov'}
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Jurisdiction:</strong>{' '}
              {[profile.district, profile.state, profile.country].filter(Boolean).join(', ') || 'Classified'}
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Date of Birth:</strong> {applicantData.dob || 'Orbited'}
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Phone / OTP:</strong> {applicantData.phone || 'Rotary Verified'} / {applicantData.otp || 'Mortar Fired'}
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Time Wasted Here:</strong> {minutes}m {seconds}s
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Total Mistakes / Slips:</strong> {errors} (Peak Tier: Level {highestTier})
            </div>
            <div className="bg-neutral-100 border-2 border-black rounded-lg p-2.5">
              <strong>Blind Submit Clicks:</strong> {profile.misses ?? 0} misses
            </div>
          </div>
        </div>

        <div className="bg-neutral-950 text-white border-[3px] border-black rounded-xl p-4 font-jetbrains-mono text-xs space-y-1.5 shadow-[5px_5px_0_#ff4fd8]">
          <div className="text-[#18d2ff] font-extrabold">HAMSTER FINAL NOTE:</div>
          <p>
            “We stored your 11-level passphrase on a sticky note under a warm mug. Please do not come back, {displayName}.”
          </p>
        </div>

        <button
          type="button"
          onClick={onResetPortal}
          className="w-full py-3.5 font-space-grotesk text-sm font-extrabold uppercase bg-[#2ee56b] hover:bg-emerald-400 text-black rounded-xl border-[3px] border-black shadow-[5px_5px_0_#000] cursor-pointer"
        >
          Suffer All Over Again (Reset Portal) →
        </button>
      </div>
    </PageFrame>
  );
}
