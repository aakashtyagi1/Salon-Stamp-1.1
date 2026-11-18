import { Salon } from '../models/Salon.js';

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.user?.role || 'Guest'}) is not authorized to access this resource.`,
      });
    }
    next();
  };
};

/**
 * Ensure the salon owner or staff only accesses their own salon data
 */
export const verifySalonOwnership = async (req, res, next) => {
  try {
    if (req.user.role === 'superadmin') {
      return next(); // Superadmin can access any salon
    }

    const salonId = req.params.salonId || req.body.salonId || req.query.salonId || req.user.salonId;

    if (!salonId) {
      return res.status(400).json({
        success: false,
        message: 'Salon ID is required for this operation.',
      });
    }

    const salon = await Salon.findById(salonId);
    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salon not found.',
      });
    }

    // Check if the current user owns this salon or is assigned to it
    if (
      salon.ownerId.toString() !== req.user._id.toString() &&
      req.user.salonId?.toString() !== salon._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to manage this salon.',
      });
    }

    req.salon = salon;
    next();
  } catch (err) {
    next(err);
  }
};
