(function (root) {
  'use strict';

  const units = Object.freeze({
    SPARTAN_GYM: Object.freeze({ id: 'spartan-gym', name: 'Spartan Gym' }),
    FUNCIONAL_SPARTAN: Object.freeze({ id: 'funcional-spartan', name: 'Funcional Spartan' })
  });
  const knownIds = new Set(Object.values(units).map(unit => unit.id));

  function normalizeUnitIds(value) {
    const values = Array.isArray(value) ? value : value ? [value] : [];
    return [...new Set(values.filter(unitId => knownIds.has(unitId)))];
  }

  const api = Object.freeze({ units, normalizeUnitIds });
  root.SpartanUnits = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
