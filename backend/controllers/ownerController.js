import Appointment from '../models/Appointment.js'
import CustomerProfile from '../models/CustomerProfile.js'
import Review from '../models/Review.js'
import SalonSettings from '../models/SalonSettings.js'
import Service from '../models/Service.js'
import Staff from '../models/Staff.js'
import User from '../models/User.js'
import { randomBytes } from 'node:crypto'

function parseDurationMinutes(duration) {
  if (typeof duration === 'number') {
    return duration
  }

  const match = String(duration).match(/(\d+)/)
  return match ? Number(match[1]) : 0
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
    active: service.active,
    imageUrl: service.imageUrl,
    videoUrl: service.videoUrl,
  }
}

export async function getOwnerDashboard(req, res, next) {
  try {
    const ownerId = req.user.id
    const today = new Date().toISOString().slice(0, 10)
    const [services, appointments, customers] = await Promise.all([
      Service.find({ ownerId }),
      Appointment.find({ ownerId }).sort({ date: 1, time: 1 }),
      CustomerProfile.find({ ownerId }),
    ])

    const todayAppointments = appointments.filter(
      (appointment) => appointment.date === today,
    )
    const monthlyRevenue = appointments
      .filter((appointment) => appointment.date.startsWith(today.slice(0, 7)))
      .reduce((total, appointment) => total + appointment.amount, 0)

    return res.json({
      stats: {
        todayBookings: todayAppointments.length,
        monthlyRevenue,
        activeServices: services.filter((service) => service.active).length,
        newCustomers: customers.length,
      },
      appointments: todayAppointments.slice(0, 5).map((appointment) => ({
        id: appointment.id,
        time: appointment.time,
        customer: appointment.customerName,
        service: appointment.serviceNames.join(', '),
        status: appointment.status,
        amount: appointment.amount,
      })),
    })
  } catch (error) {
    return next(error)
  }
}

export async function listOwnerServices(req, res, next) {
  try {
    const services = await Service.find({ ownerId: req.user.id }).sort({
      createdAt: -1,
    })
    return res.json({ services: services.map(serializeService) })
  } catch (error) {
    return next(error)
  }
}

export async function saveOwnerService(req, res, next) {
  const {
    name,
    category,
    duration,
    durationMinutes,
    price,
    description,
    active,
    imageUrl,
    videoUrl,
  } = req.body ?? {}
  const parsedDuration = Number(durationMinutes || parseDurationMinutes(duration))
  const parsedPrice = Number(price)

  if (
    !name ||
    !category ||
    !description ||
    !parsedDuration ||
    Number.isNaN(parsedPrice)
  ) {
    return res.status(400).json({
      message: 'Name, category, duration, price, and description are required.',
    })
  }

  try {
    const service = await Service.create({
      ownerId: req.user.id,
      name: name.trim(),
      category: category.trim(),
      durationMinutes: parsedDuration,
      price: parsedPrice,
      description: description.trim(),
      active: active !== false,
      imageUrl: imageUrl || '',
      videoUrl: videoUrl || '',
    })

    return res.status(201).json({ service: serializeService(service) })
  } catch (error) {
    return next(error)
  }
}

export async function updateOwnerService(req, res, next) {
  try {
    const service = await Service.findOne({
      _id: req.params.serviceId,
      ownerId: req.user.id,
    })

    if (!service) {
      return res.status(404).json({ message: 'Service not found.' })
    }

    const allowedFields = [
      'name',
      'category',
      'durationMinutes',
      'price',
      'description',
      'active',
      'imageUrl',
      'videoUrl',
    ]

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        service[field] = req.body[field]
      }
    })

    if (req.body.duration !== undefined) {
      service.durationMinutes = parseDurationMinutes(req.body.duration)
    }

    await service.save()
    return res.json({ service: serializeService(service) })
  } catch (error) {
    return next(error)
  }
}

export async function listOwnerAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ ownerId: req.user.id }).sort({
      date: 1,
      time: 1,
    })

    return res.json({
      appointments: appointments.map((appointment) => ({
        id: appointment.id,
        type: appointment.date >= new Date().toISOString().slice(0, 10)
          ? 'upcoming'
          : 'past',
        time: appointment.time,
        date: appointment.date,
        customer: appointment.customerName,
        service: appointment.serviceNames.join(', '),
        status: appointment.status,
        amount: appointment.amount,
      })),
    })
  } catch (error) {
    return next(error)
  }
}

export async function createOwnerAppointment(req, res, next) {
  const { customerName, serviceIds, date, time, status } = req.body ?? {}

  if (!customerName || !Array.isArray(serviceIds) || !date || !time) {
    return res.status(400).json({
      message: 'Customer, services, date, and time are required.',
    })
  }

  try {
    const services = await Service.find({
      _id: { $in: serviceIds },
      ownerId: req.user.id,
    })

    if (services.length !== serviceIds.length) {
      return res.status(400).json({ message: 'One or more services are invalid.' })
    }

    const appointment = await Appointment.create({
      ownerId: req.user.id,
      customerId: req.user.id,
      customerName: customerName.trim(),
      serviceIds: services.map((service) => service.id),
      serviceNames: services.map((service) => service.name),
      date,
      time,
      status: status || 'Confirmed',
      amount: services.reduce((total, service) => total + service.price, 0),
    })

    try {
      const generatedEmail = `${customerName
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '.')}@${req.user.id}.booking`
      await CustomerProfile.findOneAndUpdate(
        { ownerId: req.user.id, name: customerName.trim() },
        {
          $setOnInsert: {
            ownerId: req.user.id,
            name: customerName.trim(),
            email: generatedEmail,
            phone: '',
          },
          $set: { phone: '', lastVisit: date },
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

export async function cancelOwnerAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      ownerId: req.user.id,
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

export async function listOwnerCustomers(req, res, next) {
  try {
    const customers = await CustomerProfile.find({ ownerId: req.user.id }).sort({
      createdAt: -1,
    })
    return res.json({ customers })
  } catch (error) {
    return next(error)
  }
}

export async function createOwnerCustomer(req, res, next) {
  const { name, email, phone } = req.body ?? {}

  if (!name || !email) {
    return res.status(400).json({
      message: 'Customer name and email are required.',
    })
  }

  try {
    const customer = await CustomerProfile.create({
      ownerId: req.user.id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
    })
    return res.status(201).json({ customer })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'This customer already exists.',
      })
    }
    return next(error)
  }
}

export async function getOwnerSettings(req, res, next) {
  try {
    const settings = await SalonSettings.findOne({ ownerId: req.user.id })
    return res.json({ settings })
  } catch (error) {
    return next(error)
  }
}

export async function updateOwnerSettings(req, res, next) {
  try {
    const settings = await SalonSettings.findOneAndUpdate(
      { ownerId: req.user.id },
      { $set: { ...req.body, ownerId: req.user.id } },
      { upsert: true, new: true, runValidators: true },
    )
    return res.json({ settings })
  } catch (error) {
    return next(error)
  }
}

export async function rescheduleOwnerAppointment(req, res, next) {
  const { date, time } = req.body ?? {}

  if (!date || !time) {
    return res.status(400).json({ message: 'Date and time are required.' })
  }

  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      ownerId: req.user.id,
    })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    if (appointment.status === 'Cancelled') {
      return res.status(400).json({ message: 'Cannot reschedule a cancelled appointment.' })
    }

    const settings = await SalonSettings.findOne({ ownerId: req.user.id })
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
      ownerId: req.user.id,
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

export async function updateOwnerAppointmentStatus(req, res, next) {
  const { status } = req.body ?? {}

  const allowedStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled']
  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Valid status is required.' })
  }

  try {
    const appointment = await Appointment.findOne({
      _id: req.params.appointmentId,
      ownerId: req.user.id,
    })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' })
    }

    appointment.status = status
    await appointment.save()

    return res.json({ appointment })
  } catch (error) {
    return next(error)
  }
}

export async function getOwnerStaff(req, res, next) {
  try {
    const staff = await Staff.find({
      ownerId: req.user.id,
      isDeleted: false,
    }).sort({ createdAt: -1 })
    return res.json({ staff })
  } catch (error) {
    return next(error)
  }
}

export async function getOwnerStaffHistory(req, res, next) {
  try {
    const staff = await Staff.find({
      ownerId: req.user.id,
      isDeleted: true,
    }).sort({ deletedAt: -1 })
    return res.json({ staff })
  } catch (error) {
    return next(error)
  }
}

export async function createOwnerStaff(req, res, next) {
  const { name, email, phone, role } = req.body ?? {}

  if (!name) {
    return res.status(400).json({ message: 'Staff name is required.' })
  }

  try {
    const staff = await Staff.create({
      ownerId: req.user.id,
      name: name.trim(),
      email: email ? email.trim().toLowerCase() : '',
      phone: phone || '',
      role: role || 'stylist',
      active: true,
      isDeleted: false,
    })
    return res.status(201).json({ staff })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Staff with this email already exists.' })
    }
    return next(error)
  }
}

export async function updateOwnerStaff(req, res, next) {
  const { name, email, phone, role, active } = req.body ?? {}

  try {
    const staff = await Staff.findOne({
      _id: req.params.staffId,
      ownerId: req.user.id,
    })

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found.' })
    }

    if (name !== undefined) staff.name = name.trim()
    if (email !== undefined) staff.email = email.trim().toLowerCase()
    if (phone !== undefined) staff.phone = phone || ''
    if (role !== undefined) staff.role = role
    if (active !== undefined) staff.active = active

    await staff.save()
    return res.json({ staff })
  } catch (error) {
    return next(error)
  }
}

export async function deleteOwnerStaff(req, res, next) {
  try {
    const staff = await Staff.findOne({
      _id: req.params.staffId,
      ownerId: req.user.id,
    })

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found.' })
    }

    staff.isDeleted = true
    staff.deletedAt = new Date()
    staff.active = false
    await staff.save()

    return res.json({ message: 'Staff member moved to history.' })
  } catch (error) {
    return next(error)
  }
}

export async function restoreOwnerStaff(req, res, next) {
  try {
    const staff = await Staff.findOne({
      _id: req.params.staffId,
      ownerId: req.user.id,
      isDeleted: true,
    })

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found in history.' })
    }

    staff.isDeleted = false
    staff.deletedAt = null
    staff.active = true
    await staff.save()

    return res.json({ staff })
  } catch (error) {
    return next(error)
  }
}

export async function permanentDeleteOwnerStaff(req, res, next) {
  try {
    const staff = await Staff.findOneAndDelete({
      _id: req.params.staffId,
      ownerId: req.user.id,
      isDeleted: true,
    })

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found in history.' })
    }

    return res.json({ message: 'Staff member permanently deleted.' })
  } catch (error) {
    return next(error)
  }
}

export async function getOwnerReviews(req, res, next) {
  try {
    const reviews = await Review.find({ salonId: req.user.id })
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
    return res.json({ reviews })
  } catch (error) {
    return next(error)
  }
}

export async function getOwnerAnalytics(req, res, next) {
  try {
    const ownerId = req.user.id
    const now = new Date()
    const today = now.toISOString().slice(0, 10)
    const monthStart = `${today.slice(0, 7)}-01`

    const [appointments, services, customers, reviews] = await Promise.all([
      Appointment.find({ ownerId }),
      Service.find({ ownerId }),
      CustomerProfile.find({ ownerId }),
      Review.find({ salonId: ownerId }),
    ])

    const todayAppointments = appointments.filter((a) => a.date === today)
    const monthAppointments = appointments.filter((a) => a.date >= monthStart)
    const nonCancelledMonthAppointments = monthAppointments.filter(
      (a) => a.status !== 'Cancelled',
    )
    const monthlyRevenue = nonCancelledMonthAppointments.reduce(
      (total, a) => total + a.amount,
      0,
    )
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((total, r) => total + r.rating, 0) / reviews.length).toFixed(1)
        : 0

    return res.json({
      stats: {
        todayBookings: todayAppointments.length,
        monthlyBookings: monthAppointments.length,
        monthlyRevenue,
        totalServices: services.length,
        activeServices: services.filter((s) => s.active).length,
        totalCustomers: customers.length,
        totalReviews: reviews.length,
        averageRating: Number(avgRating),
      },
      recentAppointments: todayAppointments.slice(0, 5).map((a) => ({
        id: a.id,
        time: a.time,
        customer: a.customerName,
        service: a.serviceNames.join(', '),
        status: a.status,
        amount: a.amount,
      })),
    })
  } catch (error) {
    return next(error)
  }
}
