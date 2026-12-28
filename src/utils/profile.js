function hasCompleteBirthProfile(user) {
  return Boolean(
    user
    && user.dateOfBirth
    && user.timeOfBirth
    && typeof user.placeOfBirth === 'string'
    && user.placeOfBirth.trim()
    && Number.isFinite(user.latitude)
    && Number.isFinite(user.longitude)
  );
}

module.exports = { hasCompleteBirthProfile };
