import Appointment from '../models/Appointment.js'
import CustomerProfile from '../models/CustomerProfile.js'
import Review from '../models/Review.js'
import SalonSettings from '../models/SalonSettings.js'
import Service from '../models/Service.js'
import User from '../models/User.js'

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function serializeService(service) {
  return {
    id: service.id,
    name: service.name,
    category: service.category,
    durationMinutes: service.durationMinutes,
    duration: `${service.durationMinutes} min`,
    price: service.price,
    description: service.description,
    imageUrl: service.imageUrl,
    videoUrl: service.videoUrl,
  }
}

export async function listCustomerSalons(req, res, next) {
  try {
    const owners = await User.find({ role: 'owner' })
    const ownerIds = owners.map((owner) => owner.id)
    const [settings, services, appointments] = await Promise.all([
      SalonSettings.find({ ownerId: { $in: ownerIds } }),
      Service.find({
        ownerId: { $in: ownerIds },
        active: true,
      }).sort({ createdAt: -1 }),
      Appointment.find({
        ownerId: { $in: ownerIds },
        status: { $ne: 'Cancelled' },
      }),
    ])

    const settingsByOwner = new Map(
      settings.map((setting) => [setting.ownerId.toString(), setting]),
    )
    const servicesByOwner = new Map()
    const bookedTimesByOwner = new Map()

    services.forEach((service) => {
      const ownerKey = service.ownerId.toString()
      if (!servicesByOwner.has(ownerKey)) {
        servicesByOwner.set(ownerKey, [])
      }
      servicesByOwner.get(ownerKey).push(service)
    })

    appointments.forEach((appointment) => {
      const ownerKey = appointment.ownerId.toString()
      if (!bookedTimesByOwner.has(ownerKey)) {
        bookedTimesByOwner.set(ownerKey, {})
      }
      const ownerBookings = bookedTimesByOwner.get(ownerKey)
      ownerBookings[appointment.date] = [
        ...(ownerBookings[appointment.date] || []),
        appointment.time,
      ]
    })

    const salons = owners
      .filter((owner) => servicesByOwner.has(owner.id))
      .map((owner) => {
        const setting = settingsByOwner.get(owner.id)
        const salonName = setting?.salonName || owner.name
        return {
          id: owner.id,
          ownerId: owner.id,
          slug: slugify(salonName),
          name: salonName,
          location: setting?.address || 'Location not added',
          phone: setting?.phone || '',
          description: setting?.description || '',
          services: servicesByOwner
            .get(owner.id)
            .map(serializeService),
          availability: setting
            ? {
                openingTime: setting.openingTime,
                closingTime: setting.closingTime,
                slotInterval: setting.slotInterval,
                openDays: setting.openDays,
                closedDates: setting.closedDates,
                blockedTimes: setting.blockedTimes,
                timeSlots: setting.timeSlots,
                bookedTimesByDate:
                  bookedTimesByOwner.get(owner.id) || {},
              }
            : null,
        }
      })

    return res.json({ salons })
  } catch (error) {
    return next(error)
  }
}

export async function getCustomerSalon(req, res, next) {
  try {
    const identifier = decodeURIComponent(req.params.salonSlug || '')
    const normalized = slugify(identifier)
    const result = await listCustomerSalonsPayload()
    const salon = result.find(
      (item) =>
        item.id === identifier ||
        item.slug === identifier ||
        item.slug === normalized ||
        slugify(item.name) === normalized
    )

    if (!salon) {
      return res.status(404).json({ message: 'Salon not found.' })
    }

    return res.json({ salon })
  } catch (error) {
    return next(error)
  }
}

async function listCustomerSalonsPayload() {
  const owners = await User.find({ role: 'owner' })
  const ownerIds = owners.map((owner) => owner.id)
  const [settings, services, appointments] = await Promise.all([
    SalonSettings.find({ ownerId: { $in: ownerIds } }),
    Service.find({ ownerId: { $in: ownerIds }, active: true }),
    Appointment.find({
      ownerId: { $in: ownerIds },
      status: { $ne: 'Cancelled' },
    }),
  ])

  const settingsByOwner = new Map(
    settings.map((setting) => [setting.ownerId.toString(), setting]),
  )
  const servicesByOwner = new Map()
  const bookedTimesByOwner = new Map()

  services.forEach((service) => {
    const ownerKey = service.ownerId.toString()
    if (!servicesByOwner.has(ownerKey)) {
      servicesByOwner.set(ownerKey, [])
    }
    servicesByOwner.get(ownerKey).push(service)
  })

  appointments.forEach((appointment) => {
    const ownerKey = appointment.ownerId.toString()
    if (!bookedTimesByOwner.has(ownerKey)) {
      bookedTimesByOwner.set(ownerKey, {})
    }
    const ownerBookings = bookedTimesByOwner.get(ownerKey)
    ownerBookings[appointment.date] = [
      ...(ownerBookings[appointment.date] || []),
      appointment.time,
    ]
  })

  return owners
    .filter((owner) => servicesByOwner.has(owner.id))
    .map((owner) => {
      const setting = settingsByOwner.get(owner.id)
      const salonName = setting?.salonName || owner.name
      return {
        id: owner.id,
        ownerId: owner.id,
        slug: slugify(salonName),
        name: salonName,
        location: setting?.address || 'Location not added',
        phone: setting?.phone || '',
        description: setting?.description || '',
        services: servicesByOwner.get(owner.id).map(serializeService),
        availability: setting
          ? {
              openingTime: setting.openingTime,
              closingTime: setting.closingTime,
              slotInterval: setting.slotInterval,
              openDays: setting.openDays,
              closedDates: setting.closedDates,
              blockedTimes: setting.blockedTimes,
              timeSlots: setting.timeSlots,
              bookedTimesByDate:
                bookedTimesByOwner.get(owner.id) || {},
            }
          : null,
      }
    })
}

export async function listCustomerAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({
      customerId: req.user.id,
    }).sort({ date: 1, time: 1 })
    const ownerIds = appointments.map((appointment) => appointment.ownerId)
    const [owners, settings] = await Promise.all([
      User.find({ _id: { $in: ownerIds } }),
      SalonSettings.find({ ownerId: { $in: ownerIds } }),
    ])
    const ownerNames = new Map(
      owners.map((owner) => [owner.id, owner.name]),
    )
    const salonNames = new Map(
      settings.map((setting) => [
        setting.ownerId.toString(),
        setting.salonName,
      ]),
    )
    const locations = new Map(
      settings.map((setting) => [
        setting.ownerId.toString(),
        setting.address,
      ]),
    )

    return res.json({
      appointments: appointments.map((appointment) => ({
        id: appointment.id,
        type: appointment.date >= new Date().toISOString().slice(0, 10)
          ? 'upcoming'
          : 'past',
        status: appointment.status,
        day: appointment.date.slice(8, 10),
        month: new Date(`${appointment.date}T00:00:00`).toLocaleString('en-US', {
          month: 'short',
        }).toUpperCase(),
        salon:
          salonNames.get(appointment.ownerId.toString()) ||
          ownerNames.get(appointment.ownerId.toString()) ||
          'Salon',
        service: appointment.serviceNames.join(', '),
        time: appointment.time,
        location:
          locations.get(appointment.ownerId.toString()) || 'Location not added',
      })),
    })
  } catch (error) {
    return next(error)
  }
}

export async function createCustomerAppointment(req, res, next) {
  const { ownerId, serviceIds, date, time } = req.body ?? {}

  if (!ownerId || !Array.isArray(serviceIds) || !date || !time) {
    return res.status(400).json({
      message: 'Salon, services, date, and time are required.',
    })
  }

  try {
    const settings = await SalonSettings.findOne({ ownerId })
    const existingAppointment = await Appointment.findOne({
      ownerId,
      date,
      time,
      status: { $ne: 'Cancelled' },
    })

    if (existingAppointment) {
      return res.status(409).json({
        message: 'This time slot is already booked.',
      })
    }

    if (settings) {
      const dayName = new Date(`${date}T00:00:00`).toLocaleDateString(
        'en-US',
        { weekday: 'short' },
      )
      const availableTimes =
        settings.timeSlots?.length > 0
          ? settings.timeSlots
          : generateAvailableTimes(settings)

      if (
        !settings.openDays.includes(dayName) ||
        settings.closedDates.includes(date) ||
        settings.blockedTimes.includes(time) ||
        !availableTimes.includes(time)
      ) {
        return res.status(409).json({
          message: 'This date or time is not available.',
        })
      }
    }

    const services = await Service.find({
      _id: { $in: serviceIds },
      ownerId,
      active: true,
    })

    if (services.length !== serviceIds.length) {
      return res.status(400).json({ message: 'One or more services are invalid.' })
    }

    const appointment = await Appointment.create({
      ownerId,
      customerId: req.user.id,
      customerName: req.user.name,
      serviceIds: services.map((service) => service.id),
      serviceNames: services.map((service) => service.name),
      date,
      time,
      status: 'Confirmed',
      amount: services.reduce((total, service) => total + service.price, 0),
    })

    try {
      await CustomerProfile.findOneAndUpdate(
        { ownerId, email: req.user.email },
        {
          $setOnInsert: {
            ownerId,
            name: req.user.name,
            email: req.user.email,
            phone: '',
          },
          $set: { name: req.user.name, lastVisit: date },
          $inc: { visits: 1, spent: appointment.amount },
        },
        { upsert: true, new: true },
      )
    } catch {
      // Profile sync must never break a booking.
    }

    return res.status(201).json({ appointment })
  } catch (error) {
    return next(error)
  }
}

export async function cancelCustomerAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      customerId: req.user.id,
    })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    if (appointment.status === 'Cancelled') {
      return res.status(400).json({ message: 'Appointment is already cancelled.' })
    }

    appointment.status = 'Cancelled'
    await appointment.save()

    return res.json({ appointment })
  } catch (error) {
    return next(error)
  }
}

function generateAvailableTimes(settings) {
  const [openingHour, openingMinute] = settings.openingTime
    .split(':')
    .map(Number)
  const [closingHour, closingMinute] = settings.closingTime
    .split(':')
    .map(Number)
  const start = openingHour * 60 + openingMinute
  const end = closingHour * 60 + closingMinute
  const slots = []

  for (
    let minutes = start;
    minutes < end;
    minutes += settings.slotInterval
  ) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    slots.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`)
  }

  return slots
}

export async function getCustomerFavorites(req, res, next) {
  try {
    const user = await User.findById(req.user.id).populate('favorites')
    return res.json({
      favorites: (user?.favorites || []).map((owner) => ({
        ownerId: owner.id,
        name: owner.name,
      })),
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateCustomerFavorites(req, res, next) {
  const { ownerIds } = req.body ?? {}

  if (!Array.isArray(ownerIds)) {
    return res.status(400).json({ message: 'ownerIds must be an array.' })
  }

  try {
    const validOwners = await User.find({
      _id: { $in: ownerIds },
      role: 'owner',
    })

    await User.findByIdAndUpdate(req.user.id, {
      favorites: validOwners.map((owner) => owner.id),
    })

    return res.json({ favorites: validOwners.map((owner) => owner.id) })
  } catch (error) {
    return next(error)
  }
}

export async function getCustomerReviews(req, res, next) {
  try {
    const { salonId } = req.params
    const reviews = await Review.find({ salonId })
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
    return res.json({ reviews })
  } catch (error) {
    return next(error)
  }
}

export async function createCustomerReview(req, res, next) {
  const { salonId } = req.params
  const { rating, comment } = req.body ?? {}

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5.' })
  }

  try {
    const appointment = await Appointment.findOne({
      _id: req.body.appointmentId,
      customerId: req.user.id,
      ownerId: salonId,
      status: { $in: ['Confirmed', 'Completed'] },
    })

    if (!appointment) {
      return res.status(404).json({
        message: 'No completed appointment found for this salon to review.',
      })
    }

    const existingReview = await Review.findOne({
      salonId,
      customerId: req.user.id,
      appointmentId: appointment._id,
    })

    if (existingReview) {
      return res.status(409).json({ message: 'You already reviewed this appointment.' })
    }

    const review = await Review.create({
      salonId,
      customerId: req.user.id,
      appointmentId: appointment._id,
      rating: Number(rating),
      comment: comment || '',
    })

    return res.status(201).json({ review })
  } catch (error) {
    return next(error)
  }
}

export async function rescheduleCustomerAppointment(req, res, next) {
  const { date, time } = req.body ?? {}

  if (!date || !time) {
    return res.status(400).json({ message: 'Date and time are required.' })
  }

  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      customerId: req.user.id,
    })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    if (appointment.status === 'Cancelled') {
      return res.status(400).json({ message: 'Cannot reschedule a cancelled appointment.' })
    }

    const settings = await SalonSettings.findOne({ ownerId: appointment.ownerId })
    if (settings) {
      const dayName = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
      })
      const availableTimes =
        settings.timeSlots?.length > 0
          ? settings.timeSlots
          : generateAvailableTimes(settings)

      if (
        !settings.openDays.includes(dayName) ||
        settings.closedDates.includes(date) ||
        settings.blockedTimes.includes(time) ||
        !availableTimes.includes(time)
      ) {
        return res.status(409).json({ message: 'This date or time is not available.' })
      }
    }

    const existing = await Appointment.findOne({
      ownerId: appointment.ownerId,
      date,
      time,
      status: { $ne: 'Cancelled' },
      _id: { $ne: appointment._id },
    })

    if (existing) {
      return res.status(409).json({ message: 'This time slot is already booked.' })
    }

    appointment.date = date
    appointment.time = time
    await appointment.save()

    return res.json({ appointment })
  } catch (error) {
    return next(error)
  }
}
