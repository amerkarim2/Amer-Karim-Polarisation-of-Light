// Amer Karim Polarisation of Light - Malus law through one polaroid and through a stack, the intensity left after
// unpolarised light meets the first sheet, and the Brewster angle where the reflected ray is completely polarised
// (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function nonNegative(v, name) {
    var n = num(v, name);
    if (n < 0) throw new Error(name + ' ما ينفعش يكون سالب');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  // I = I0 cos^2(theta) between two polarising directions
  function malus(opts) {
    var o = opts || {};
    var i0 = nonNegative(o.incident, 'شدة الضوء الساقط');
    var angle = num(o.angleDeg, 'الزاوية بين المحورين');
    var a = ((angle % 180) + 180) % 180;
    var ratio = Math.cos(rad(a));
    ratio = ratio * ratio;
    return {
      incident: i0,
      angleDeg: a,
      ratio: ratio,
      transmitted: i0 * ratio,
      crossed: Math.abs(a - 90) < 1e-12,
      parallel: a < 1e-12 || Math.abs(a - 180) < 1e-12
    };
  }

  // unpolarised light loses half at the first sheet, then Malus applies to every sheet after it
  function stack(opts) {
    var o = opts || {};
    var i0 = nonNegative(o.incident, 'شدة الضوء الساقط');
    var angles = o.anglesDeg;
    if (!angles || !angles.length) throw new Error('اكتب زاوية واحدة على الأقل');
    var i = 0, k, a, step, rows = [], angle, ratio;
    for (k = 0; k < angles.length; k++) {
      angle = num(angles[k], 'الزاوية رقم ' + (k + 1));
      if (k === 0) {
        i = i0 / 2;
        rows.push({ n: 1, angleDeg: angle, before: i0, after: i, note: 'الضوء غير المستقطب يفقد نصف شدته عند أول شريحة' });
      } else {
        var before = i;
        a = ((angle - num(angles[k - 1], 'الزاوية السابقة')) % 180 + 180) % 180;
        ratio = Math.cos(rad(a));
        i = before * ratio * ratio;
        rows.push({ n: k + 1, angleDeg: angle, between: a, before: before, after: i, note: 'قانون مالوس بين الشريحتين' });
      }
    }
    return {
      incident: i0,
      sheets: angles.length,
      transmitted: i,
      fraction: i / (i0 || 1),
      rows: rows
    };
  }

  // tan(theta_B) = n2 / n1, and the reflected ray then leaves at right angles to the refracted one
  function brewster(opts) {
    var o = opts || {};
    var n1 = positive(o.n1 === undefined ? 1 : o.n1, 'معامل انكسار الوسط الأول');
    var n2 = positive(o.n2, 'معامل انكسار الوسط الثاني');
    var theta = deg(Math.atan(n2 / n1));
    var refracted = 90 - theta;
    var check = Math.sin(rad(theta)) / Math.sin(rad(refracted));
    return {
      n1: n1,
      n2: n2,
      angleDeg: theta,
      refractedDeg: refracted,
      ratioCheck: check,
      note: 'الشعاع المنعكس مستقطب تماماً في مستوى سطح السطح العاكس'
    };
  }

  // the angle between the two directions that leaves a given fraction of the light
  function angleForFraction(opts) {
    var o = opts || {};
    var f = num(o.fraction, 'النسبة المطلوبة');
    if (f < 0 || f > 1) throw new Error('النسبة لازم تكون بين صفر و1');
    return {
      fraction: f,
      angleDeg: deg(Math.acos(Math.sqrt(f)))
    };
  }

  var api = {
    malus: malus,
    stack: stack,
    brewster: brewster,
    angleForFraction: angleForFraction
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Polarisation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);