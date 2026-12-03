import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  green: '#176B45',
  greenDark: '#124E36',
  greenLight: '#E8F3EC',
  blue: '#315C78',
  ink: '#1D2924',
  muted: '#738078',
  line: '#E8ECE8',
  paper: '#F7F8F5',
  white: '#FFFFFF',
  orange: '#D9873B',
  red: '#B95349',
};

const LOCATIONS = ['Aliabad', 'Karimabad', 'Gilgit', 'Skardu', 'Islamabad', 'Other'];
const VEHICLES = ['SUV', 'Sedan', 'Van'];
const DATES = [
  { label: 'Today', offset: 0 },
  { label: 'Tomorrow', offset: 1 },
  { label: 'In 2 days', offset: 2 },
  { label: 'In 3 days', offset: 3 },
];

const makeDate = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formatDate = (value) => {
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' });
};

const INITIAL_RIDES = [
  {
    id: 'ride-1',
    from: 'Karimabad',
    to: 'Gilgit',
    date: makeDate(1),
    time: '8:30 AM',
    seats: 3,
    fare: 1200,
    vehicle: 'Toyota Prado',
    vehicleType: 'SUV',
    driverId: 'driver-1',
    driverName: 'Hassan Ali',
    initials: 'HA',
    verified: true,
    preference: 'Any passenger',
    notes: 'Pickup near Karimabad Bazaar',
    status: 'Published',
  },
  {
    id: 'ride-2',
    from: 'Gilgit',
    to: 'Skardu',
    date: makeDate(2),
    time: '7:00 AM',
    seats: 2,
    fare: 2500,
    vehicle: 'Honda BR-V',
    vehicleType: 'SUV',
    driverId: 'driver-2',
    driverName: 'Maryam Shah',
    initials: 'MS',
    verified: true,
    preference: 'Women and families',
    notes: 'One short stop on the way',
    status: 'Published',
  },
  {
    id: 'ride-3',
    from: 'Islamabad',
    to: 'Gilgit',
    date: makeDate(3),
    time: '6:00 PM',
    seats: 4,
    fare: 4800,
    vehicle: 'Toyota Hiace',
    vehicleType: 'Van',
    driverId: 'driver-3',
    driverName: 'Aziz Khan',
    initials: 'AK',
    verified: false,
    preference: 'Any passenger',
    notes: 'Departure from Faizabad',
    status: 'Published',
  },
  {
    id: 'ride-mine',
    from: 'Gilgit',
    to: 'Aliabad',
    date: makeDate(2),
    time: '9:15 AM',
    seats: 3,
    fare: 1500,
    vehicle: 'Suzuki Vitara',
    vehicleType: 'SUV',
    driverId: 'me',
    driverName: 'Ayesha Khan',
    initials: 'AK',
    verified: false,
    preference: 'Any passenger',
    notes: 'Meet outside the main bus terminal',
    status: 'Published',
  },
];

const INITIAL_BOOKINGS = [
  {
    id: 'booking-demo',
    rideId: 'ride-mine',
    passengerName: 'Hamza Raza',
    initials: 'HR',
    seats: 1,
    status: 'Pending',
  },
  {
    id: 'booking-mine',
    rideId: 'ride-1',
    passengerName: 'You',
    initials: 'AK',
    seats: 1,
    status: 'Pending',
  },
];

const money = (amount) => `PKR ${Number(amount).toLocaleString('en-PK')}`;

function Pill({ children, tone = 'green' }) {
  const tones = {
    green: { backgroundColor: COLORS.greenLight, color: COLORS.green },
    orange: { backgroundColor: '#FFF2E5', color: '#A76324' },
    red: { backgroundColor: '#FBECE9', color: COLORS.red },
    grey: { backgroundColor: '#F0F2EF', color: COLORS.muted },
  };
  return (
    <View style={[styles.pill, { backgroundColor: tones[tone].backgroundColor }]}>
      <Text style={[styles.pillText, { color: tones[tone].color }]}>{children}</Text>
    </View>
  );
}

function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={onAction} accessibilityRole="button">
          <Text style={styles.textAction}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function ActionButton({ label, onPress, variant = 'primary', disabled = false, compact = false }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        compact && styles.buttonCompact,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'quiet' && styles.buttonQuiet,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant !== 'primary' && styles.buttonTextDark,
          variant === 'danger' && styles.buttonTextDanger,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Avatar({ initials, size = 44, color = COLORS.greenLight }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.32 }]}>{initials}</Text>
    </View>
  );
}

function RouteLine({ from, to }) {
  return (
    <View style={styles.routeRow}>
      <View style={styles.routeDots}>
        <View style={styles.routeDot} />
        <View style={styles.routeDash} />
        <View style={[styles.routeDot, styles.routeDotEnd]} />
      </View>
      <View style={styles.routeNames}>
        <Text style={styles.routePlace}>{from}</Text>
        <Text style={styles.routePlace}>{to}</Text>
      </View>
    </View>
  );
}

function RideCard({ ride, onPress, ownRide = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`${ride.from} to ${ride.to}, ${money(ride.fare)} per seat`}
      onPress={onPress}
      style={styles.rideCard}
    >
      <View style={styles.rideCardTop}>
        <View style={styles.rideDate}>
          <Text style={styles.rideDateText}>{formatDate(ride.date)}</Text>
          <Text style={styles.rideTime}>{ride.time}</Text>
        </View>
        <View style={styles.fareBlock}>
          <Text style={styles.fare}>{money(ride.fare)}</Text>
          <Text style={styles.fareCaption}>per seat</Text>
        </View>
      </View>
      <View style={styles.routeCardRow}>
        <RouteLine from={ride.from} to={ride.to} />
        <View style={styles.rideDetails}>
          <Text style={styles.rideDetailText}>{ride.vehicle}</Text>
          <Text style={styles.rideDetailText}>{ride.seats} seats left</Text>
        </View>
      </View>
      <View style={styles.cardDivider} />
      <View style={styles.driverRow}>
        <Avatar initials={ride.initials} size={38} color="#E5ECE9" />
        <View style={styles.driverInfo}>
          <View style={styles.driverNameRow}>
            <Text style={styles.driverName}>{ownRide ? 'Your ride' : ride.driverName}</Text>
            {ride.verified ? <Text style={styles.verifiedMark}>✓ Verified</Text> : null}
          </View>
          <Text style={styles.driverCaption}>{ride.preference || 'Community ride'}</Text>
        </View>
        <Text style={styles.cardArrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

function BookingCard({ booking, ride, onCancel, onStatusChange, onOpen }) {
  const tone = booking.status === 'Accepted' ? 'green' : booking.status === 'Rejected' ? 'red' : 'orange';
  return (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardHeading}>{ride ? `${ride.from} to ${ride.to}` : 'Ride unavailable'}</Text>
          <Text style={styles.cardSubheading}>
            {ride ? `${formatDate(ride.date)} · ${ride.time} · ${booking.seats} seat${booking.seats === 1 ? '' : 's'}` : ''}
          </Text>
        </View>
        <Pill tone={tone}>{booking.status}</Pill>
      </View>
      {booking.passengerName !== 'You' ? (
        <Text style={styles.bookingPassenger}>Passenger · {booking.passengerName}</Text>
      ) : null}
      {ride ? (
        <View style={styles.bookingMeta}>
          <Text style={styles.bookingMetaText}>Driver · {ride.driverName}</Text>
          <Text style={styles.bookingMetaText}>{money(ride.fare)} / seat</Text>
        </View>
      ) : null}
      <View style={styles.bookingActions}>
        {booking.status === 'Accepted' ? (
          <ActionButton label="Contact driver" onPress={onOpen} compact />
        ) : null}
        {booking.status === 'Pending' && onStatusChange ? (
          <>
            <ActionButton label="Accept" onPress={() => onStatusChange('Accepted')} compact />
            <ActionButton label="Decline" onPress={() => onStatusChange('Rejected')} variant="secondary" compact />
          </>
        ) : null}
        {(booking.status === 'Pending' || booking.status === 'Accepted') && onCancel ? (
          <ActionButton label="Cancel" onPress={onCancel} variant="quiet" compact />
        ) : null}
      </View>
    </View>
  );
}

export default function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [role, setRole] = useState('Passenger');
  const [tab, setTab] = useState('home');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loginError, setLoginError] = useState('');
  const [rides, setRides] = useState(INITIAL_RIDES);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [pickup, setPickup] = useState('Gilgit');
  const [destination, setDestination] = useState('Skardu');
  const [travelDate, setTravelDate] = useState(makeDate(2));
  const [dateFilter, setDateFilter] = useState(true);
  const [selectedRide, setSelectedRide] = useState(null);
  const [choice, setChoice] = useState(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [seatsRequested, setSeatsRequested] = useState(1);
  const [notice, setNotice] = useState('');
  const [reportTarget, setReportTarget] = useState(null);
  const [reports, setReports] = useState([
    { id: 'report-1', title: 'Unclear pickup instructions', detail: 'Ride · Islamabad to Gilgit', status: 'Open' },
  ]);
  const [hiddenRideIds, setHiddenRideIds] = useState([]);
  const [suspended, setSuspended] = useState(false);
  const [draft, setDraft] = useState({
    from: 'Gilgit',
    to: 'Aliabad',
    date: makeDate(1),
    time: '8:00 AM',
    vehicle: '',
    seats: '3',
    fare: '',
    notes: '',
  });

  const remainingSeats = (ride) =>
    Math.max(
      0,
      ride.seats -
        bookings
          .filter((booking) => booking.rideId === ride.id && booking.status === 'Accepted')
          .reduce((sum, booking) => sum + booking.seats, 0),
    );
  const activeRides = rides
    .filter((ride) => ride.status === 'Published' && !hiddenRideIds.includes(ride.id))
    .map((ride) => ({ ...ride, seats: remainingSeats(ride) }));
  const searchedRides = activeRides.filter(
    (ride) =>
      ride.from === pickup &&
      ride.to === destination &&
      (!dateFilter || ride.date === travelDate) &&
      ride.seats > 0,
  );
  const myBookings = bookings.filter((booking) => booking.passengerName === 'You');
  const myRides = rides
    .filter((ride) => ride.driverId === 'me')
    .map((ride) => ({ ...ride, seats: remainingSeats(ride) }));
  const incomingBookings = bookings.filter((booking) =>
    myRides.some((ride) => ride.id === booking.rideId),
  );

  const showNotice = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 2800);
  };

  const requestDemoCode = () => {
    if (phone.replace(/\D/g, '').length < 10) {
      setLoginError('Enter a phone number with at least 10 digits.');
      return;
    }
    setLoginError('');
    setOtpSent(true);
  };

  const verifyDemoCode = () => {
    if (otp !== '123456') {
      setLoginError('That demo code is not right. Try 123456.');
      return;
    }
    setLoginError('');
    setSignedIn(true);
    setRole('Passenger');
    setTab('home');
    showNotice('You’re in the RideHunza demo.');
  };

  const requestRide = () => {
    if (!selectedRide || selectedRide.seats < seatsRequested) {
      showNotice('Those seats are no longer available.');
      return;
    }
    if (bookings.some((booking) => booking.rideId === selectedRide.id && booking.passengerName === 'You' && ['Pending', 'Accepted'].includes(booking.status))) {
      showNotice('You already have an active request for this ride.');
      return;
    }
    setBookings((current) => [
      ...current,
      {
        id: `booking-${Date.now()}`,
        rideId: selectedRide.id,
        passengerName: 'You',
        initials: 'AK',
        seats: seatsRequested,
        status: 'Pending',
      },
    ]);
    setSelectedRide(null);
    setTab('trips');
    showNotice('Request sent. The driver will confirm your seats.');
  };

  const changeBookingStatus = (bookingId, status) => {
    const booking = bookings.find((item) => item.id === bookingId);
    const ride = rides.find((item) => item.id === booking?.rideId);
    if (!booking || !ride) return;
    if (status === 'Accepted') {
      const reserved = bookings
        .filter((item) => item.rideId === ride.id && item.status === 'Accepted' && item.id !== bookingId)
        .reduce((sum, item) => sum + item.seats, 0);
      if (reserved + booking.seats > ride.seats) {
        showNotice('Not enough seats remain to accept this request.');
        return;
      }
    }
    setBookings((current) =>
      current.map((item) => (item.id === bookingId ? { ...item, status } : item)),
    );
    showNotice(status === 'Accepted' ? 'Request accepted. Seats are now reserved.' : 'Request declined.');
  };

  const cancelBooking = (bookingId) => {
    setBookings((current) =>
      current.map((item) => (item.id === bookingId ? { ...item, status: 'Cancelled' } : item)),
    );
    showNotice('Booking cancelled.');
  };

  const updateRideStatus = (rideId, status) => {
    setRides((current) =>
      current.map((ride) => (ride.id === rideId ? { ...ride, status } : ride)),
    );
    if (status === 'Cancelled' || status === 'Completed') {
      setBookings((current) =>
        current.map((booking) =>
          booking.rideId === rideId && ['Pending', 'Accepted'].includes(booking.status)
            ? { ...booking, status }
            : booking,
        ),
      );
    }
    showNotice(`Ride marked ${status.toLowerCase()}.`);
  };

  const publishRide = () => {
    const fare = Number(draft.fare);
    const seats = Number(draft.seats);
    if (!draft.from || !draft.to || draft.from === draft.to || !draft.date || !draft.time.trim() || !draft.vehicle || !Number.isInteger(seats) || seats < 1 || seats > 8 || !Number.isFinite(fare) || fare < 1) {
      showNotice('Complete each field with a valid route, seat count and fare.');
      return;
    }
    const nextRide = {
      id: `ride-${Date.now()}`,
      from: draft.from,
      to: draft.to,
      date: draft.date,
      time: draft.time,
      seats,
      fare,
      vehicle: draft.vehicle,
      vehicleType: draft.vehicle,
      driverId: 'me',
      driverName: 'Ayesha Khan',
      initials: 'AK',
      verified: false,
      preference: 'Any passenger',
      notes: draft.notes.trim(),
      status: 'Published',
    };
    setRides((current) => [nextRide, ...current]);
    setShowPostForm(false);
    setTab('home');
    setRole('Driver');
    showNotice('Your ride is published in this demo.');
  };

  const submitReport = () => {
    if (!reportTarget) return;
    setReports((current) => [
      ...current,
      {
        id: `report-${Date.now()}`,
        title: `Passenger report for ${reportTarget.from} to ${reportTarget.to}`,
        detail: `Ride · ${formatDate(reportTarget.date)}`,
        status: 'Open',
      },
    ]);
    setReportTarget(null);
    setSelectedRide(null);
    showNotice('Report sent to the RideHunza review team.');
  };

  const openRide = (ride) => {
    setSeatsRequested(1);
    setSelectedRide(ride);
  };

  const openLocationChoice = (field) => setChoice({ field, type: 'location' });
  const openDateChoice = (field) => setChoice({ field, type: 'date' });
  const setRouteValue = (field, value) => {
    if (field === 'pickup') setPickup(value);
    if (field === 'destination') setDestination(value);
    if (field === 'from') setDraft((current) => ({ ...current, from: value }));
    if (field === 'to') setDraft((current) => ({ ...current, to: value }));
  };
  const showSearch = () => {
    setDateFilter(true);
    setTab('explore');
  };

  const homeTab = role === 'Driver' ? 'Dashboard' : role === 'Admin' ? 'Moderation' : 'Home';
  const navTabs = [
    { id: 'home', title: homeTab, icon: role === 'Driver' ? '▤' : role === 'Admin' ? '◈' : '⌂' },
    { id: 'explore', title: 'Explore', icon: '⌕' },
    { id: 'trips', title: role === 'Driver' ? 'Requests' : 'My rides', icon: '▱' },
    { id: 'profile', title: 'Profile', icon: '○' },
  ];

  const renderLocationButton = (label, value, field) => (
    <TouchableOpacity onPress={() => openLocationChoice(field)} style={styles.selectorField} accessibilityRole="button">
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.selectorValueRow}>
        <Text style={styles.selectorValue}>{value}</Text>
        <Text style={styles.chevron}>⌄</Text>
      </View>
    </TouchableOpacity>
  );

  const renderDateButton = (label = 'Travel date') => (
    <TouchableOpacity onPress={() => openDateChoice('searchDate')} style={[styles.selectorField, styles.dateField]} accessibilityRole="button">
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.selectorValueRow}>
        <Text style={styles.selectorValue}>▦  {formatDate(travelDate)}</Text>
        <Text style={styles.chevron}>⌄</Text>
      </View>
    </TouchableOpacity>
  );

  const renderRideList = (list) =>
    list.length ? (
      list.map((ride) => (
        <RideCard
          key={ride.id}
          ride={ride}
          ownRide={ride.driverId === 'me'}
          onPress={() => openRide(ride)}
        />
      ))
    ) : (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyIcon}>⌕</Text>
        <Text style={styles.emptyTitle}>No rides found yet</Text>
        <Text style={styles.emptyText}>Try another date or route. New community rides will show up here.</Text>
        <TouchableOpacity onPress={() => setDateFilter(false)} accessibilityRole="button">
          <Text style={styles.textAction}>Show all upcoming rides</Text>
        </TouchableOpacity>
      </View>
    );

  const renderHome = () => {
    if (role === 'Driver') {
      const pendingCount = incomingBookings.filter((booking) => booking.status === 'Pending').length;
      return (
        <>
          <View style={styles.driverHero}>
            <Text style={styles.eyebrowLight}>DRIVER DASHBOARD</Text>
            <Text style={styles.driverHeroTitle}>Good morning, Ayesha</Text>
            <Text style={styles.driverHeroCopy}>Your next ride starts with a few open seats.</Text>
            <TouchableOpacity style={styles.heroButton} onPress={() => setShowPostForm(true)} accessibilityRole="button">
              <Text style={styles.heroButtonText}>＋  Post a ride</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{myRides.filter((ride) => ride.status === 'Published').length}</Text>
              <Text style={styles.statLabel}>Published rides</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{pendingCount}</Text>
              <Text style={styles.statLabel}>New requests</Text>
            </View>
          </View>
          <SectionTitle title="Booking requests" action="View all" onAction={() => setTab('trips')} />
          {incomingBookings.filter((booking) => booking.status === 'Pending').length ? (
            incomingBookings
              .filter((booking) => booking.status === 'Pending')
              .map((booking) => {
                const ride = rides.find((item) => item.id === booking.rideId);
                return (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    ride={ride}
                    onStatusChange={(status) => changeBookingStatus(booking.id, status)}
                  />
                );
              })
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>You’re all caught up</Text>
              <Text style={styles.emptyText}>New passenger requests will appear here.</Text>
            </View>
          )}
          <SectionTitle title="Your rides" />
          {myRides.filter((ride) => !['Completed', 'Cancelled'].includes(ride.status)).length ? (
            myRides
              .filter((ride) => !['Completed', 'Cancelled'].includes(ride.status))
              .map((ride) => (
                <View key={ride.id}>
                  <RideCard ride={ride} ownRide onPress={() => openRide(ride)} />
                  <View style={styles.rideManagement}>
                    <Pill tone={ride.status === 'Published' ? 'green' : 'orange'}>{ride.status}</Pill>
                    {ride.status === 'Published' ? (
                      <>
                        <TouchableOpacity onPress={() => updateRideStatus(ride.id, 'Full')} accessibilityRole="button">
                          <Text style={styles.moderationAction}>Close listing</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => updateRideStatus(ride.id, 'In progress')} accessibilityRole="button">
                          <Text style={styles.textAction}>Start trip</Text>
                        </TouchableOpacity>
                      </>
                    ) : ride.status === 'In progress' ? (
                      <TouchableOpacity onPress={() => updateRideStatus(ride.id, 'Completed')} accessibilityRole="button">
                        <Text style={styles.textAction}>Complete trip</Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity onPress={() => updateRideStatus(ride.id, 'Cancelled')} accessibilityRole="button">
                      <Text style={styles.moderationAction}>Cancel ride</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No active rides</Text>
              <Text style={styles.emptyText}>Post a ride when you are ready to share a journey.</Text>
            </View>
          )}
        </>
      );
    }
    if (role === 'Admin') {
      return (
        <>
          <View style={styles.driverHero}>
            <Text style={styles.eyebrowLight}>ADMIN WORKSPACE · DEMO</Text>
            <Text style={styles.driverHeroTitle}>Keep the community moving</Text>
            <Text style={styles.driverHeroCopy}>Review reports and moderate demo listings.</Text>
          </View>
          <View style={styles.statRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{activeRides.length}</Text>
              <Text style={styles.statLabel}>Live listings</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{reports.filter((report) => report.status === 'Open').length}</Text>
              <Text style={styles.statLabel}>Open reports</Text>
            </View>
          </View>
          <SectionTitle title="Community reports" />
          {reports.map((report) => (
            <View key={report.id} style={styles.reportCard}>
              <View style={styles.bookingHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardHeading}>{report.title}</Text>
                  <Text style={styles.cardSubheading}>{report.detail}</Text>
                </View>
                <Pill tone={report.status === 'Open' ? 'orange' : 'green'}>{report.status}</Pill>
              </View>
              {report.status === 'Open' ? (
                <ActionButton
                  label="Mark reviewed"
                  compact
                  variant="secondary"
                  onPress={() =>
                    setReports((current) =>
                      current.map((item) => (item.id === report.id ? { ...item, status: 'Reviewed' } : item)),
                    )
                  }
                />
              ) : null}
            </View>
          ))}
          <SectionTitle title="Listings" />
          {activeRides.map((ride) => (
            <View key={ride.id} style={styles.moderationRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardHeading}>{ride.from} → {ride.to}</Text>
                <Text style={styles.cardSubheading}>{ride.driverName} · {formatDate(ride.date)}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setHiddenRideIds((current) => [...current, ride.id])}
                accessibilityRole="button"
              >
                <Text style={styles.moderationAction}>Hide ride</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      );
    }

    return (
      <>
        <View style={styles.welcomeRow}>
          <View>
            <Text style={styles.greeting}>Salam, Ayesha 👋</Text>
            <Text style={styles.welcomeSub}>Where are you headed?</Text>
          </View>
          <TouchableOpacity onPress={() => setTab('profile')} accessibilityRole="button" accessibilityLabel="Open profile">
            <Avatar initials="AK" size={46} color="#DCEBE1" />
          </TouchableOpacity>
        </View>

        <View style={styles.landscape}>
          <View style={styles.sun} />
          <View style={styles.mountainBack} />
          <View style={styles.mountainFront} />
          <View style={styles.landscapeWords}>
            <Text style={styles.eyebrowLight}>TRAVEL TOGETHER</Text>
            <Text style={styles.landscapeTitle}>The mountains{'\n'}are better shared.</Text>
            <Text style={styles.landscapeCaption}>Find your seat across the North.</Text>
          </View>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.searchCardTitle}>Find your ride</Text>
          <View style={styles.routeSelectors}>
            {renderLocationButton('FROM', pickup, 'pickup')}
            <TouchableOpacity
              onPress={() => {
                setPickup(destination);
                setDestination(pickup);
              }}
              style={styles.swapButton}
              accessibilityRole="button"
              accessibilityLabel="Swap pickup and destination"
            >
              <Text style={styles.swapIcon}>⇅</Text>
            </TouchableOpacity>
            {renderLocationButton('TO', destination, 'destination')}
          </View>
          {renderDateButton()}
          <ActionButton label="Search rides  →" onPress={showSearch} />
        </View>

        <SectionTitle title="Popular routes" action="Explore" onAction={() => setTab('explore')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.routeChips}>
          {[
            { from: 'Gilgit', to: 'Skardu', caption: 'Mountain escape' },
            { from: 'Karimabad', to: 'Gilgit', caption: 'Local favourite' },
            { from: 'Islamabad', to: 'Gilgit', caption: 'Northbound' },
          ].map((route) => (
            <TouchableOpacity
              key={`${route.from}-${route.to}`}
              style={styles.popularRoute}
              onPress={() => {
                setPickup(route.from);
                setDestination(route.to);
                setDateFilter(false);
                setTab('explore');
              }}
              accessibilityRole="button"
            >
              <Text style={styles.popularRouteIcon}>⌁</Text>
              <Text style={styles.popularRouteName}>{route.from} → {route.to}</Text>
              <Text style={styles.popularRouteCaption}>{route.caption}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <SectionTitle title="Rides happening soon" action="See all" onAction={() => { setDateFilter(false); setTab('explore'); }} />
        {renderRideList(activeRides.slice(0, 3))}

        <View style={styles.communityNote}>
          <Text style={styles.communityIcon}>✦</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.communityTitle}>A community on the move</Text>
            <Text style={styles.communityCopy}>Share the journey. Meet the people who call these mountains home.</Text>
          </View>
        </View>
      </>
    );
  };

  const renderExplore = () => (
    <>
      <View style={styles.pageHeading}>
        <Text style={styles.pageEyebrow}>DISCOVER THE NORTH</Text>
        <Text style={styles.pageTitle}>Explore rides</Text>
        <Text style={styles.pageSubtitle}>Find a seat with someone going your way.</Text>
      </View>
      <View style={styles.searchCard}>
        <View style={styles.routeSelectors}>
          {renderLocationButton('FROM', pickup, 'pickup')}
          <TouchableOpacity
            onPress={() => {
              setPickup(destination);
              setDestination(pickup);
            }}
            style={styles.swapButton}
            accessibilityRole="button"
            accessibilityLabel="Swap pickup and destination"
          >
            <Text style={styles.swapIcon}>⇅</Text>
          </TouchableOpacity>
          {renderLocationButton('TO', destination, 'destination')}
        </View>
        {renderDateButton()}
        <ActionButton label="Update search" onPress={() => setDateFilter(true)} />
      </View>
      <View style={styles.resultsHeading}>
        <View>
          <Text style={styles.sectionTitle}>{pickup} to {destination}</Text>
          <Text style={styles.resultsSub}>
            {dateFilter ? formatDate(travelDate) : 'All upcoming dates'} · {searchedRides.length} {searchedRides.length === 1 ? 'ride' : 'rides'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.filterButton, !dateFilter && styles.filterButtonActive]}
          onPress={() => setDateFilter((current) => !current)}
          accessibilityRole="button"
        >
          <Text style={[styles.filterButtonText, !dateFilter && styles.filterButtonTextActive]}>▤  Date</Text>
        </TouchableOpacity>
      </View>
      {renderRideList(searchedRides)}
      <View style={styles.noticeCard}>
        <Text style={styles.noticeIcon}>ⓘ</Text>
        <Text style={styles.noticeCopy}>Booking requests are confirmed only after the driver accepts. Fare shown is per seat.</Text>
      </View>
    </>
  );

  const renderTrips = () => {
    if (role === 'Driver') {
      return (
        <>
          <View style={styles.pageHeading}>
            <Text style={styles.pageEyebrow}>YOUR PASSENGERS</Text>
            <Text style={styles.pageTitle}>Ride requests</Text>
            <Text style={styles.pageSubtitle}>Review each request before you reserve seats.</Text>
          </View>
          {incomingBookings.length ? (
            incomingBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                ride={rides.find((ride) => ride.id === booking.rideId)}
                onStatusChange={(status) => changeBookingStatus(booking.id, status)}
                onCancel={() => cancelBooking(booking.id)}
                onOpen={() =>
                  showNotice('Passenger contact is hidden in this demo. A live app should share it after acceptance.')
                }
              />
            ))
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>▱</Text>
              <Text style={styles.emptyTitle}>No requests yet</Text>
              <Text style={styles.emptyText}>Passenger requests will appear here when someone asks to join your ride.</Text>
            </View>
          )}
          <SectionTitle title="Your rides" />
          {renderRideList(myRides)}
        </>
      );
    }
    return (
      <>
        <View style={styles.pageHeading}>
          <Text style={styles.pageEyebrow}>YOUR JOURNEYS</Text>
          <Text style={styles.pageTitle}>My rides</Text>
          <Text style={styles.pageSubtitle}>Keep track of your requests and upcoming trips.</Text>
        </View>
        {myBookings.length ? (
          myBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              ride={rides.find((ride) => ride.id === booking.rideId)}
              onCancel={() => cancelBooking(booking.id)}
              onOpen={() =>
                showNotice('Driver contact is hidden in this demo. A live app should reveal it after acceptance.')
              }
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>⌁</Text>
            <Text style={styles.emptyTitle}>Your next journey starts here</Text>
            <Text style={styles.emptyText}>Search rides and send a request. Your upcoming trips will be saved here.</Text>
            <ActionButton label="Explore rides" onPress={() => setTab('explore')} compact />
          </View>
        )}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeIcon}>ⓘ</Text>
          <Text style={styles.noticeCopy}>Your seat is confirmed only when the driver accepts your request.</Text>
        </View>
      </>
    );
  };

  const renderProfile = () => (
    <>
      <View style={styles.profileHero}>
        <Avatar initials="AK" size={72} color="#DCEBE1" />
        <Text style={styles.profileName}>Ayesha Khan</Text>
        <Text style={styles.profilePhone}>{phone || '+92 300 123 4567'}</Text>
        <View style={styles.phoneVerified}>
          <Text style={styles.phoneVerifiedText}>Development OTP · not verified in production</Text>
        </View>
      </View>
      <Text style={styles.fieldLabel}>ACCOUNT ROLE</Text>
      <View style={styles.roleSwitch}>
        {['Passenger', 'Driver', 'Admin'].map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.roleOption, role === item && styles.roleOptionActive]}
            onPress={() => {
              setRole(item);
              setTab('home');
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: role === item }}
          >
            <Text style={[styles.roleOptionText, role === item && styles.roleOptionTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.profileMenu}>
        {[
          { icon: '♧', title: 'Help & support', subtitle: 'Get answers or report a problem' },
          { icon: '◉', title: 'Privacy & safety', subtitle: 'Your information stays protected' },
          { icon: '⌘', title: 'Language', subtitle: 'English' },
        ].map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.profileMenuItem}
            onPress={() => showNotice(item.title === 'Help & support' ? 'For this demo, use Report a problem on a ride.' : `${item.title} settings will be available soon.`)}
            accessibilityRole="button"
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeading}>{item.title}</Text>
              <Text style={styles.cardSubheading}>{item.subtitle}</Text>
            </View>
            <Text style={styles.cardArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.demoNotice}>
        <Text style={styles.demoNoticeTitle}>Prototype account</Text>
        <Text style={styles.demoNoticeCopy}>This local demo has no real sign-in or phone verification. Never share real personal or vehicle information here.</Text>
      </View>
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() => {
          setSignedIn(false);
          setOtpSent(false);
          setOtp('');
          setLoginError('');
          setTab('home');
        }}
        accessibilityRole="button"
      >
        <Text style={styles.signOutText}>Sign out of demo</Text>
      </TouchableOpacity>
      {suspended ? (
        <View style={styles.demoNotice}>
          <Text style={styles.demoNoticeTitle}>Account suspended</Text>
          <Text style={styles.demoNoticeCopy}>Admin moderation has paused this demo account.</Text>
          <ActionButton label="Reactivate demo account" compact variant="secondary" onPress={() => setSuspended(false)} />
        </View>
      ) : null}
      {role === 'Admin' ? (
        <ActionButton label="Suspend demo account" variant="danger" onPress={() => { setSuspended(true); showNotice('Demo account suspended.'); }} />
      ) : null}
    </>
  );

  const renderLogin = () => (
    <View style={styles.loginPage}>
      <View style={styles.loginIllustration}>
        <View style={styles.loginSun} />
        <View style={styles.loginMountainBack} />
        <View style={styles.loginMountainFront} />
        <View style={styles.loginBrand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>R</Text></View>
          <Text style={styles.loginBrandName}>RideHunza</Text>
        </View>
        <View style={styles.loginHeroCopy}>
          <Text style={styles.eyebrowLight}>A BETTER WAY THROUGH THE NORTH</Text>
          <Text style={styles.loginTitle}>Good journeys{'\n'}are shared.</Text>
        </View>
      </View>
      <Text style={styles.loginHeading}>{otpSent ? 'Check your number' : 'Find your way together'}</Text>
      <Text style={styles.loginSubtitle}>
        {otpSent
          ? `Enter the demo code for ${phone}.`
          : 'Find a seat, share the road, and meet the people who make every trip special.'}
      </Text>
      {otpSent ? (
        <>
          <View style={styles.loginInput}>
            <Text style={styles.fieldLabel}>DEMO CODE</Text>
            <TextInput
              value={otp}
              onChangeText={(value) => { setOtp(value); setLoginError(''); }}
              style={styles.loginTextInput}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="6-digit code"
              placeholderTextColor="#A1AAA4"
              accessibilityLabel="Demo verification code"
            />
          </View>
          <Text style={styles.devCodeHint}>Development-only code: 123456. No SMS is sent.</Text>
          {loginError ? <Text style={styles.loginError}>{loginError}</Text> : null}
          <ActionButton label="Verify demo code" onPress={verifyDemoCode} />
          <TouchableOpacity
            style={styles.changeNumber}
            onPress={() => { setOtpSent(false); setOtp(''); setLoginError(''); }}
            accessibilityRole="button"
          >
            <Text style={styles.changeNumberText}>Use a different phone number</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <View style={styles.loginInput}>
            <Text style={styles.fieldLabel}>PHONE NUMBER</Text>
            <TextInput
              value={phone}
              onChangeText={(value) => { setPhone(value); setLoginError(''); }}
              style={styles.loginTextInput}
              keyboardType="phone-pad"
              maxLength={18}
              placeholder="+92 300 123 4567"
              placeholderTextColor="#A1AAA4"
              accessibilityLabel="Phone number"
            />
          </View>
          {loginError ? <Text style={styles.loginError}>{loginError}</Text> : null}
          <ActionButton label="Continue with phone  →" onPress={requestDemoCode} />
          <Text style={styles.loginDisclaimer}>
            Prototype only: no SMS, real account, or phone verification. Use any 10-digit number to continue.
          </Text>
        </>
      )}
      <View style={styles.loginFoot}>
        <Text style={styles.loginFootText}>Starting in Gilgit-Baltistan and Islamabad</Text>
      </View>
    </View>
  );

  const currentScreen = !signedIn
    ? renderLogin()
    : tab === 'home'
      ? renderHome()
      : tab === 'explore'
        ? renderExplore()
        : tab === 'trips'
          ? renderTrips()
          : renderProfile();

  const modalRide = selectedRide;

  return (
    <View style={styles.app}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.brandLockup} onPress={() => setTab('home')} accessibilityRole="button">
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>R</Text></View>
            <View>
              <Text style={styles.brandName}>ridehunza</Text>
              <Text style={styles.brandTagline}>GO TOGETHER</Text>
            </View>
          </TouchableOpacity>
          {signedIn ? (
            <TouchableOpacity style={styles.locationTag} onPress={() => showNotice('Serving Gilgit-Baltistan and Islamabad')} accessibilityRole="button">
              <Text style={styles.locationPin}>⌖</Text>
              <Text style={styles.locationTagText}>Northern Pakistan</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {currentScreen}
        </ScrollView>

        {signedIn ? (
          <View style={styles.bottomBar}>
            {navTabs.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setTab(item.id)}
                style={styles.navItem}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === item.id }}
                accessibilityLabel={item.title}
              >
                <View style={[styles.navIconWrap, tab === item.id && styles.navIconWrapActive]}>
                  <Text style={[styles.navIcon, tab === item.id && styles.navIconActive]}>{item.icon}</Text>
                </View>
                <Text style={[styles.navLabel, tab === item.id && styles.navLabelActive]}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </View>

      {notice ? (
        <View style={styles.toast} accessibilityLiveRegion="polite">
          <Text style={styles.toastText}>{notice}</Text>
        </View>
      ) : null}

      <Modal visible={Boolean(choice && choice.type !== 'vehicle')} transparent animationType="slide" onRequestClose={() => setChoice(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={styles.backdropDismiss} onPress={() => setChoice(null)} accessibilityLabel="Close picker" />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetTitleRow}>
              <Text style={styles.sheetTitle}>
                {choice?.type === 'date' ? 'Choose a travel date' : 'Choose a location'}
              </Text>
              <TouchableOpacity onPress={() => setChoice(null)} accessibilityRole="button">
                <Text style={styles.closeButton}>×</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 350 }} showsVerticalScrollIndicator={false}>
              {choice?.type === 'location'
                ? LOCATIONS.map((place) => (
                  <TouchableOpacity
                    key={place}
                    style={styles.choiceRow}
                    onPress={() => {
                      setRouteValue(choice.field, place);
                      setChoice(null);
                    }}
                    accessibilityRole="button"
                  >
                    <Text style={styles.choiceIcon}>⌖</Text>
                    <Text style={styles.choiceLabel}>{place}</Text>
                    {(choice.field === 'pickup' ? pickup : choice.field === 'destination' ? destination : choice.field === 'from' ? draft.from : draft.to) === place
                      ? <Text style={styles.choiceCheck}>✓</Text>
                      : null}
                  </TouchableOpacity>
                ))
                : DATES.map((date) => {
                  const value = makeDate(date.offset);
                  return (
                    <TouchableOpacity
                      key={date.label}
                      style={styles.choiceRow}
                      onPress={() => {
                        if (choice?.field === 'draftDate') setDraft((current) => ({ ...current, date: value }));
                        else setTravelDate(value);
                        setChoice(null);
                      }}
                      accessibilityRole="button"
                    >
                      <Text style={styles.choiceIcon}>▦</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.choiceLabel}>{date.label}</Text>
                        <Text style={styles.choiceHint}>{formatDate(value)}</Text>
                      </View>
                      {(choice?.field === 'draftDate' ? draft.date : travelDate) === value ? <Text style={styles.choiceCheck}>✓</Text> : null}
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(modalRide)} transparent animationType="slide" onRequestClose={() => setSelectedRide(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={styles.backdropDismiss} onPress={() => setSelectedRide(null)} accessibilityLabel="Close ride details" />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            {modalRide ? (
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ maxHeight: '90%' }}>
                <View style={styles.sheetTitleRow}>
                  <View>
                    <Text style={styles.sheetEyebrow}>RIDE DETAILS</Text>
                    <Text style={styles.sheetTitle}>{modalRide.from} to {modalRide.to}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedRide(null)} accessibilityRole="button">
                    <Text style={styles.closeButton}>×</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.detailRouteCard}>
                  <RouteLine from={modalRide.from} to={modalRide.to} />
                  <View style={styles.detailRouteRight}>
                    <Text style={styles.detailDate}>{formatDate(modalRide.date)}</Text>
                    <Text style={styles.cardSubheading}>{modalRide.time}</Text>
                  </View>
                </View>
                <View style={styles.detailDriver}>
                  <Avatar initials={modalRide.initials} size={48} color="#E5ECE9" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.driverName}>{modalRide.driverName}</Text>
                    <Text style={styles.driverCaption}>{modalRide.verified ? '✓ Phone verified' : 'Community driver'}</Text>
                  </View>
                  {modalRide.verified ? <Pill>Verified</Pill> : null}
                </View>
                <View style={styles.detailGrid}>
                  {[
                    ['VEHICLE', modalRide.vehicle],
                    ['SEATS LEFT', String(modalRide.seats)],
                    ['FARE / SEAT', money(modalRide.fare)],
                    ['PREFERENCE', modalRide.preference || 'Any passenger'],
                  ].map(([label, value]) => (
                    <View key={label} style={styles.detailCell}>
                      <Text style={styles.fieldLabel}>{label}</Text>
                      <Text style={styles.detailValue}>{value}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.pickupNote}>
                  <Text style={styles.pickupNoteTitle}>Pickup notes</Text>
                  <Text style={styles.pickupNoteText}>{modalRide.notes || 'Pickup details to be confirmed with the driver.'}</Text>
                </View>
                {modalRide.driverId === 'me' ? (
                  <View style={styles.noticeCard}>
                    <Text style={styles.noticeIcon}>ⓘ</Text>
                    <Text style={styles.noticeCopy}>This is your listing. Review passenger requests from the Driver dashboard.</Text>
                  </View>
                ) : (
                  <>
                    <View style={styles.seatPickerRow}>
                      <View>
                        <Text style={styles.pickupNoteTitle}>Seats to request</Text>
                        <Text style={styles.cardSubheading}>{modalRide.seats} currently available</Text>
                      </View>
                      <View style={styles.stepper}>
                        <TouchableOpacity
                          style={styles.stepperButton}
                          onPress={() => setSeatsRequested((current) => Math.max(1, current - 1))}
                          accessibilityRole="button"
                          accessibilityLabel="Remove one seat"
                        >
                          <Text style={styles.stepperText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.seatCount}>{seatsRequested}</Text>
                        <TouchableOpacity
                          style={styles.stepperButton}
                          onPress={() => setSeatsRequested((current) => Math.min(modalRide.seats, current + 1))}
                          accessibilityRole="button"
                          accessibilityLabel="Add one seat"
                        >
                          <Text style={styles.stepperText}>＋</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={styles.fareSummary}>
                      <Text style={styles.cardSubheading}>Estimated total · {seatsRequested} seat{seatsRequested === 1 ? '' : 's'}</Text>
                      <Text style={styles.summaryPrice}>{money(modalRide.fare * seatsRequested)}</Text>
                    </View>
                    <ActionButton label="Request seats" onPress={requestRide} />
                    <Text style={styles.sheetFootnote}>No payment is collected in this demo. Your request is not confirmed until the driver accepts.</Text>
                    <TouchableOpacity
                      style={styles.reportLink}
                      onPress={() => setReportTarget(modalRide)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.reportLinkText}>⚑  Report a problem with this ride</Text>
                    </TouchableOpacity>
                  </>
                )}
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal visible={showPostForm} transparent animationType="slide" onRequestClose={() => setShowPostForm(false)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={styles.backdropDismiss} onPress={() => setShowPostForm(false)} accessibilityLabel="Close post a ride form" />
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.formSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetTitleRow}>
              <View>
                <Text style={styles.sheetEyebrow}>HELP SOMEONE GET THERE</Text>
                <Text style={styles.sheetTitle}>Post a ride</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPostForm(false)} accessibilityRole="button">
                <Text style={styles.closeButton}>×</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.formRouteRow}>
                <View style={{ flex: 1 }}>{renderLocationButton('FROM', draft.from, 'from')}</View>
                <View style={{ width: 10 }} />
                <View style={{ flex: 1 }}>{renderLocationButton('TO', draft.to, 'to')}</View>
              </View>
              <View style={styles.formRouteRow}>
                <TouchableOpacity style={styles.inputField} onPress={() => openDateChoice('draftDate')} accessibilityRole="button">
                  <Text style={styles.fieldLabel}>DATE</Text>
                  <Text style={styles.inputValue}>{formatDate(draft.date)}</Text>
                </TouchableOpacity>
                <View style={{ width: 10 }} />
                <View style={styles.inputField}>
                  <Text style={styles.fieldLabel}>DEPARTURE TIME</Text>
                  <TextInput
                    value={draft.time}
                    onChangeText={(time) => setDraft((current) => ({ ...current, time }))}
                    style={styles.inputText}
                    placeholder="e.g. 8:30 AM"
                    placeholderTextColor="#A1AAA4"
                    accessibilityLabel="Departure time"
                  />
                </View>
              </View>
              <TouchableOpacity style={styles.inputField} onPress={() => setChoice({ type: 'vehicle' })} accessibilityRole="button">
                <Text style={styles.fieldLabel}>VEHICLE</Text>
                <Text style={styles.inputValue}>{draft.vehicle || 'Choose a vehicle'}</Text>
              </TouchableOpacity>
              <View style={styles.formRouteRow}>
                <View style={[styles.inputField, { flex: 0.72 }]}>
                  <Text style={styles.fieldLabel}>AVAILABLE SEATS</Text>
                  <TextInput
                    value={draft.seats}
                    onChangeText={(seats) => setDraft((current) => ({ ...current, seats }))}
                    style={styles.inputText}
                    keyboardType="number-pad"
                    accessibilityLabel="Available seats"
                  />
                </View>
                <View style={{ width: 10 }} />
                <View style={[styles.inputField, { flex: 1.28 }]}>
                  <Text style={styles.fieldLabel}>FARE · PKR / SEAT</Text>
                  <TextInput
                    value={draft.fare}
                    onChangeText={(fare) => setDraft((current) => ({ ...current, fare }))}
                    style={styles.inputText}
                    keyboardType="number-pad"
                    placeholder="e.g. 1500"
                    placeholderTextColor="#A1AAA4"
                    accessibilityLabel="Fare per seat in Pakistani rupees"
                  />
                </View>
              </View>
              <View style={styles.inputField}>
                <Text style={styles.fieldLabel}>PICKUP NOTES</Text>
                <TextInput
                  value={draft.notes}
                  onChangeText={(notes) => setDraft((current) => ({ ...current, notes }))}
                  style={[styles.inputText, styles.notesInput]}
                  placeholder="Where should passengers meet you?"
                  placeholderTextColor="#A1AAA4"
                  multiline
                  maxLength={140}
                  accessibilityLabel="Pickup notes"
                />
              </View>
              <View style={styles.noticeCard}>
                <Text style={styles.noticeIcon}>ⓘ</Text>
                <Text style={styles.noticeCopy}>Only share your phone number after accepting a booking. Vehicle registration stays private.</Text>
              </View>
              <ActionButton label="Publish ride" onPress={publishRide} />
              <View style={{ height: 24 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={Boolean(reportTarget)} transparent animationType="fade" onRequestClose={() => setReportTarget(null)}>
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Report this ride?</Text>
            <Text style={styles.dialogCopy}>Our moderation team will review this listing. This demo does not contact a real support team.</Text>
            <View style={styles.dialogActions}>
              <ActionButton label="Keep browsing" variant="secondary" compact onPress={() => setReportTarget(null)} />
              <ActionButton label="Send report" compact onPress={submitReport} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={choice?.type === 'vehicle'} transparent animationType="slide" onRequestClose={() => setChoice(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={styles.backdropDismiss} onPress={() => setChoice(null)} accessibilityLabel="Close vehicle picker" />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetTitleRow}>
              <Text style={styles.sheetTitle}>Choose your vehicle</Text>
              <TouchableOpacity onPress={() => setChoice(null)} accessibilityRole="button">
                <Text style={styles.closeButton}>×</Text>
              </TouchableOpacity>
            </View>
            {VEHICLES.map((vehicle) => (
              <TouchableOpacity
                key={vehicle}
                style={styles.choiceRow}
                onPress={() => {
                  setDraft((current) => ({ ...current, vehicle }));
                  setChoice(null);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.choiceIcon}>⌑</Text>
                <Text style={styles.choiceLabel}>{vehicle}</Text>
                {draft.vehicle === vehicle ? <Text style={styles.choiceCheck}>✓</Text> : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: '#EEF1ED',
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.paper,
    overflow: 'hidden',
  },
  topBar: {
    height: 70,
    paddingHorizontal: 22,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#EFF1EE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: COLORS.green,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandMarkText: { color: COLORS.white, fontSize: 21, fontWeight: '800', fontStyle: 'italic' },
  brandName: { color: COLORS.ink, fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  brandTagline: { color: COLORS.muted, fontSize: 8, fontWeight: '700', letterSpacing: 1.5, marginTop: 1 },
  locationTag: {
    backgroundColor: COLORS.paper,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 11,
    gap: 5,
  },
  locationPin: { color: COLORS.green, fontSize: 15 },
  locationTagText: { color: COLORS.ink, fontSize: 11, fontWeight: '600' },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  greeting: { color: COLORS.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.35 },
  welcomeSub: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  avatar: { justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: COLORS.greenDark, fontWeight: '800' },
  landscape: {
    height: 176,
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: '#315C78',
    marginBottom: 18,
    justifyContent: 'center',
  },
  sun: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#EDBC80',
    right: 48,
    top: 24,
    opacity: 0.95,
  },
  mountainBack: {
    position: 'absolute',
    right: -25,
    bottom: -34,
    width: 245,
    height: 155,
    backgroundColor: '#779A91',
    transform: [{ rotate: '-30deg' }],
    borderRadius: 25,
  },
  mountainFront: {
    position: 'absolute',
    right: 60,
    bottom: -106,
    width: 238,
    height: 160,
    backgroundColor: COLORS.green,
    transform: [{ rotate: '-31deg' }],
    borderRadius: 28,
  },
  landscapeWords: { paddingHorizontal: 20, zIndex: 2 },
  eyebrowLight: { color: '#DFE9E1', fontSize: 9, fontWeight: '800', letterSpacing: 1.8 },
  landscapeTitle: { color: COLORS.white, fontSize: 22, lineHeight: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 8 },
  landscapeCaption: { color: '#E4EAE7', fontSize: 11, marginTop: 7 },
  searchCard: {
    padding: 16,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#EBEEEA',
    marginBottom: 24,
  },
  searchCardTitle: { color: COLORS.ink, fontSize: 15, fontWeight: '700', marginBottom: 12 },
  routeSelectors: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  selectorField: {
    flex: 1,
    minHeight: 58,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
  },
  fieldLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
  selectorValueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  selectorValue: { color: COLORS.ink, fontSize: 13, fontWeight: '700' },
  chevron: { color: COLORS.muted, fontSize: 18, lineHeight: 19, marginLeft: 4 },
  swapButton: {
    zIndex: 1,
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -4,
  },
  swapIcon: { color: COLORS.green, fontSize: 17, fontWeight: '700' },
  dateField: { marginBottom: 12, minHeight: 52 },
  button: {
    backgroundColor: COLORS.green,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonCompact: { minHeight: 38, borderRadius: 10, paddingHorizontal: 13, alignSelf: 'flex-start' },
  buttonSecondary: { backgroundColor: '#EDF2EE', borderWidth: 1, borderColor: '#E3E9E4' },
  buttonQuiet: { backgroundColor: 'transparent' },
  buttonDanger: { backgroundColor: '#F8E8E6' },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  buttonTextDark: { color: COLORS.greenDark },
  buttonTextDanger: { color: COLORS.red },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 2 },
  sectionTitle: { color: COLORS.ink, fontSize: 15, fontWeight: '750', letterSpacing: -0.25 },
  textAction: { color: COLORS.green, fontSize: 12, fontWeight: '700' },
  routeChips: { paddingBottom: 22, gap: 10, paddingRight: 20 },
  loginPage: { flex: 1, paddingBottom: 18 },
  loginIllustration: { height: 224, borderRadius: 22, backgroundColor: COLORS.blue, overflow: 'hidden', justifyContent: 'flex-end', marginBottom: 22 },
  loginSun: { position: 'absolute', width: 76, height: 76, borderRadius: 38, backgroundColor: '#E8B778', right: 48, top: 27 },
  loginMountainBack: { position: 'absolute', width: 225, height: 143, right: -13, bottom: -55, borderRadius: 26, backgroundColor: '#779A91', transform: [{ rotate: '-31deg' }] },
  loginMountainFront: { position: 'absolute', width: 220, height: 143, right: 95, bottom: -114, borderRadius: 26, backgroundColor: COLORS.green, transform: [{ rotate: '-29deg' }] },
  loginBrand: { position: 'absolute', top: 19, left: 18, flexDirection: 'row', alignItems: 'center', gap: 9, zIndex: 2 },
  loginBrandName: { color: COLORS.white, fontSize: 15, fontWeight: '800', letterSpacing: -0.3 },
  loginHeroCopy: { zIndex: 2, paddingHorizontal: 19, paddingBottom: 18 },
  loginTitle: { color: COLORS.white, fontSize: 24, lineHeight: 28, fontWeight: '800', marginTop: 7, letterSpacing: -0.5 },
  loginHeading: { color: COLORS.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  loginSubtitle: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 6, marginBottom: 17 },
  loginInput: { minHeight: 63, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, backgroundColor: COLORS.white, paddingHorizontal: 13, paddingVertical: 9, justifyContent: 'center', marginBottom: 9 },
  loginTextInput: { color: COLORS.ink, fontSize: 14, fontWeight: '600', padding: 0, marginTop: 5, minHeight: 20 },
  devCodeHint: { color: COLORS.blue, fontSize: 10, lineHeight: 15, marginTop: 1, marginBottom: 12 },
  loginError: { color: COLORS.red, fontSize: 10, lineHeight: 15, marginTop: 1, marginBottom: 10 },
  loginDisclaimer: { color: COLORS.muted, fontSize: 9, lineHeight: 14, textAlign: 'center', marginTop: 11 },
  changeNumber: { alignItems: 'center', paddingVertical: 14 },
  changeNumberText: { color: COLORS.green, fontSize: 11, fontWeight: '700' },
  loginFoot: { alignItems: 'center', marginTop: 21, paddingVertical: 11 },
  loginFootText: { color: COLORS.muted, fontSize: 10 },
  popularRoute: {
    width: 162,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 15,
    padding: 13,
  },
  popularRouteIcon: { color: COLORS.green, fontSize: 20, marginBottom: 8 },
  popularRouteName: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  popularRouteCaption: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  rideCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E9ECE9',
    padding: 15,
    marginBottom: 12,
  },
  rideCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  rideDateText: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  rideTime: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  fareBlock: { alignItems: 'flex-end' },
  fare: { color: COLORS.green, fontSize: 14, fontWeight: '800' },
  fareCaption: { color: COLORS.muted, fontSize: 9, marginTop: 2 },
  routeCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  routeDots: { width: 13, height: 39, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 3, marginRight: 9 },
  routeDot: { width: 8, height: 8, borderRadius: 4, borderWidth: 2, borderColor: COLORS.green, backgroundColor: COLORS.white },
  routeDotEnd: { borderColor: COLORS.blue },
  routeDash: { position: 'absolute', top: 10, height: 16, borderLeftWidth: 1, borderStyle: 'dashed', borderColor: '#B6C5BB' },
  routeNames: { justifyContent: 'space-between', minHeight: 39 },
  routePlace: { color: COLORS.ink, fontSize: 13, fontWeight: '700' },
  rideDetails: { alignItems: 'flex-end', gap: 5 },
  rideDetailText: { color: COLORS.muted, fontSize: 10 },
  cardDivider: { height: 1, backgroundColor: '#F0F2EF', marginBottom: 11 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  driverInfo: { flex: 1 },
  driverNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  driverName: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  driverCaption: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  verifiedMark: { color: COLORS.green, fontSize: 9, fontWeight: '700' },
  cardArrow: { color: '#9AA59E', fontSize: 24, fontWeight: '300' },
  communityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EDF3EE',
    borderRadius: 15,
    padding: 15,
    marginTop: 9,
  },
  communityIcon: { color: COLORS.green, fontSize: 22 },
  communityTitle: { color: COLORS.greenDark, fontSize: 12, fontWeight: '700' },
  communityCopy: { color: '#617469', fontSize: 10, lineHeight: 15, marginTop: 4 },
  pageHeading: { marginBottom: 18, marginTop: 4 },
  pageEyebrow: { color: COLORS.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  pageTitle: { color: COLORS.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.8 },
  pageSubtitle: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
  resultsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  resultsSub: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  filterButton: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 11 },
  filterButtonActive: { backgroundColor: COLORS.greenLight, borderColor: '#CFE1D4' },
  filterButtonText: { color: COLORS.muted, fontSize: 11, fontWeight: '600' },
  filterButtonTextActive: { color: COLORS.green },
  emptyCard: { alignItems: 'center', paddingHorizontal: 23, paddingVertical: 30, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 17, marginBottom: 14 },
  emptyIcon: { color: COLORS.green, fontSize: 26, marginBottom: 10 },
  emptyTitle: { color: COLORS.ink, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  emptyText: { color: COLORS.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 6, marginBottom: 13 },
  noticeCard: { flexDirection: 'row', gap: 9, padding: 12, borderRadius: 12, backgroundColor: '#EFF3F0', marginTop: 5, marginBottom: 14 },
  noticeIcon: { color: COLORS.blue, fontSize: 14, fontWeight: '700' },
  noticeCopy: { flex: 1, color: '#53635A', fontSize: 10, lineHeight: 15 },
  pill: { borderRadius: 20, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5 },
  pillText: { fontSize: 9, fontWeight: '700' },
  bookingCard: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 16, padding: 14, marginBottom: 11 },
  bookingHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  cardHeading: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  cardSubheading: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  bookingMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderColor: '#F0F2EF' },
  bookingMetaText: { color: COLORS.muted, fontSize: 10 },
  bookingPassenger: { color: COLORS.blue, fontSize: 10, fontWeight: '700', marginTop: 10 },
  bookingActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 12 },
  driverHero: { backgroundColor: COLORS.greenDark, padding: 20, borderRadius: 20, marginBottom: 13 },
  driverHeroTitle: { color: COLORS.white, fontSize: 21, fontWeight: '800', letterSpacing: -0.45, marginTop: 9 },
  driverHeroCopy: { color: '#D4E1D8', fontSize: 11, lineHeight: 16, marginTop: 6 },
  heroButton: { alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 13, borderRadius: 10, backgroundColor: COLORS.white, marginTop: 15 },
  heroButtonText: { color: COLORS.greenDark, fontSize: 11, fontWeight: '800' },
  statRow: { flexDirection: 'row', gap: 10, marginBottom: 23 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 14, padding: 14 },
  statNumber: { color: COLORS.green, fontSize: 21, fontWeight: '800' },
  statLabel: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  reportCard: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 14, padding: 13, marginBottom: 10, gap: 12 },
  moderationRow: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 13, borderRadius: 13, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, marginBottom: 9 },
  moderationAction: { color: COLORS.red, fontSize: 10, fontWeight: '700' },
  rideManagement: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 9, backgroundColor: COLORS.white, borderRadius: 13, borderWidth: 1, borderColor: COLORS.line, padding: 11, marginTop: -7, marginBottom: 13 },
  profileHero: { alignItems: 'center', paddingVertical: 15, marginBottom: 23 },
  profileName: { color: COLORS.ink, fontSize: 18, fontWeight: '800', marginTop: 10 },
  profilePhone: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  phoneVerified: { backgroundColor: COLORS.greenLight, borderRadius: 15, paddingVertical: 6, paddingHorizontal: 10, marginTop: 10 },
  phoneVerifiedText: { color: COLORS.green, fontSize: 9, fontWeight: '700' },
  signOutButton: { alignItems: 'center', paddingVertical: 12, marginBottom: 8 },
  signOutText: { color: COLORS.red, fontSize: 11, fontWeight: '700' },
  roleSwitch: { flexDirection: 'row', padding: 4, backgroundColor: '#ECEFEB', borderRadius: 12, marginTop: 9, marginBottom: 22 },
  roleOption: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 36, borderRadius: 9 },
  roleOptionActive: { backgroundColor: COLORS.white, shadowColor: '#24352A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 1 },
  roleOptionText: { color: COLORS.muted, fontSize: 10, fontWeight: '600' },
  roleOptionTextActive: { color: COLORS.greenDark, fontWeight: '800' },
  profileMenu: { backgroundColor: COLORS.white, borderRadius: 15, borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 13, marginBottom: 14 },
  profileMenuItem: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 14, borderBottomWidth: 1, borderColor: '#F1F3F0' },
  menuIcon: { color: COLORS.green, fontSize: 19, width: 24, textAlign: 'center' },
  demoNotice: { backgroundColor: '#F0F2EF', borderRadius: 13, padding: 13, marginBottom: 12, gap: 7 },
  demoNoticeTitle: { color: COLORS.ink, fontSize: 11, fontWeight: '700' },
  demoNoticeCopy: { color: COLORS.muted, fontSize: 10, lineHeight: 15 },
  bottomBar: {
    minHeight: 66,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#E8ECE8',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 8 : 3,
    paddingTop: 5,
  },
  navItem: { minWidth: 67, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIconWrap: { minWidth: 45, height: 27, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  navIconWrapActive: { backgroundColor: COLORS.greenLight },
  navIcon: { fontSize: 19, lineHeight: 22, color: '#77837B' },
  navIconActive: { color: COLORS.green, fontWeight: '700' },
  navLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '500' },
  navLabelActive: { color: COLORS.green, fontWeight: '800' },
  toast: { position: 'absolute', bottom: 76, left: 20, right: 20, backgroundColor: '#1E3127', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, elevation: 5 },
  toastText: { color: COLORS.white, fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 16 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17, 29, 22, 0.38)' },
  backdropDismiss: { flex: 1 },
  sheet: { maxHeight: '88%', width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: COLORS.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 25 },
  sheetHandle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#D8DED9', alignSelf: 'center', marginBottom: 16 },
  sheetTitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 17 },
  sheetEyebrow: { color: COLORS.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 5 },
  sheetTitle: { color: COLORS.ink, fontSize: 19, fontWeight: '800', letterSpacing: -0.35, flex: 1 },
  closeButton: { color: COLORS.muted, fontSize: 28, lineHeight: 29, marginLeft: 10 },
  choiceRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderColor: '#F0F2EF', gap: 11 },
  choiceIcon: { color: COLORS.green, fontSize: 18, width: 24, textAlign: 'center' },
  choiceLabel: { color: COLORS.ink, fontSize: 13, fontWeight: '600', flex: 1 },
  choiceHint: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  choiceCheck: { color: COLORS.green, fontSize: 17, fontWeight: '800' },
  detailRouteCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 13, backgroundColor: COLORS.paper, marginBottom: 15 },
  detailRouteRight: { alignItems: 'flex-end' },
  detailDate: { color: COLORS.ink, fontSize: 11, fontWeight: '700' },
  detailDriver: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 14, borderBottomWidth: 1, borderColor: '#EEF0ED' },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: 6 },
  detailCell: { width: '50%', paddingVertical: 11, paddingRight: 6 },
  detailValue: { color: COLORS.ink, fontSize: 11, fontWeight: '700', marginTop: 5 },
  pickupNote: { backgroundColor: '#F5F7F4', borderRadius: 12, padding: 12, marginTop: 2, marginBottom: 14 },
  pickupNoteTitle: { color: COLORS.ink, fontSize: 11, fontWeight: '700' },
  pickupNoteText: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  seatPickerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperButton: { width: 31, height: 31, borderRadius: 10, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  stepperText: { color: COLORS.green, fontSize: 17, fontWeight: '700' },
  seatCount: { color: COLORS.ink, fontSize: 13, fontWeight: '800', minWidth: 13, textAlign: 'center' },
  fareSummary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: COLORS.line, marginTop: 12, marginBottom: 12, paddingTop: 12 },
  summaryPrice: { color: COLORS.green, fontSize: 14, fontWeight: '800' },
  sheetFootnote: { color: COLORS.muted, fontSize: 9, lineHeight: 14, textAlign: 'center', marginTop: 9 },
  reportLink: { alignItems: 'center', paddingVertical: 13 },
  reportLinkText: { color: COLORS.red, fontSize: 10, fontWeight: '700' },
  formSheet: { maxHeight: '91%', width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: COLORS.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 },
  formRouteRow: { flexDirection: 'row', alignItems: 'stretch', marginBottom: 10 },
  inputField: { minHeight: 60, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9, justifyContent: 'center', marginBottom: 10, backgroundColor: COLORS.white, flex: 1 },
  inputValue: { color: COLORS.ink, fontSize: 12, fontWeight: '600', marginTop: 7 },
  inputText: { color: COLORS.ink, fontSize: 12, fontWeight: '600', padding: 0, marginTop: 6, minHeight: 19 },
  notesInput: { minHeight: 42, textAlignVertical: 'top', paddingTop: 6 },
  dialogBackdrop: { flex: 1, backgroundColor: 'rgba(17, 29, 22, 0.45)', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: COLORS.white, borderRadius: 18, padding: 20, width: '100%', maxWidth: 400, alignSelf: 'center' },
  dialogTitle: { color: COLORS.ink, fontSize: 17, fontWeight: '800' },
  dialogCopy: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginTop: 8, marginBottom: 16 },
  dialogActions: { flexDirection: 'row', gap: 9, justifyContent: 'flex-end', flexWrap: 'wrap' },
});
