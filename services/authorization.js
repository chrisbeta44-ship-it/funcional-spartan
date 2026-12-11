(function (root) {
  'use strict';

  const knownUnits = () => root.SpartanUnits?.units || {};
  const unitIds = value => root.SpartanUnits?.normalizeUnitIds(value) || [];

  function canAccessUnit(user, unitId) {
    if (!user || !Object.values(knownUnits()).some(unit => unit.id === unitId)) return false;
    if (user.role === 'Proprietário') return true;
    return unitIds(user.unitIds).includes(unitId);
  }

  function hasPermission(user, permission, unitId) {
    if (!permission || !canAccessUnit(user, unitId)) return false;
    if (user.role === 'Proprietário') return true;
    const grants = user.permissions?.[unitId];
    return Array.isArray(grants) && grants.includes(permission);
  }

  function findDuplicatePerson(records, candidate, excludedId = '') {
    const email = String(candidate?.email || '').trim().toLowerCase();
    const cpf = String(candidate?.cpf || '').replace(/\D/g, '');
    if (!email && !cpf) return null;
    return records.find(record => {
      if (!record || record.id === excludedId) return false;
      const sameEmail = email && String(record.email || '').trim().toLowerCase() === email;
      const recordCpf = String(record.cpf || '').replace(/\D/g, '');
      const sameCpf = cpf && recordCpf && recordCpf === cpf;
      return Boolean(sameEmail || sameCpf);
    }) || null;
  }

  const api = Object.freeze({ canAccessUnit, hasPermission, findDuplicatePerson });
  root.SpartanAuthorization = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
