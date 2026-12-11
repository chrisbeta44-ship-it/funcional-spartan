(function (root) {
  'use strict';

  const PAGE_SIZE = 500;
  const localStatus = status => ({
    active: 'Ativo', pending: 'Pendente', inactive: 'Inativo', cancelled: 'Cancelado',
    past_due: 'Vencido', overdue: 'Vencido', paid: 'Pago', rejected: 'Recusado', refunded: 'Estornado'
  }[String(status || '').toLowerCase()] || status || '—');
  const datePart = value => value ? String(value).slice(0, 10) : '';
  const brl = cents => Number(cents || 0) / 100;

  function createSupabaseReadRepository(client) {
    if (!client?.from || !client?.auth) throw new TypeError('Supabase client is required.');

    async function rows(table, columns) {
      const output = [];
      for (let from = 0; ; from += PAGE_SIZE) {
        const { data, error } = await client.from(table).select(columns).range(from, from + PAGE_SIZE - 1);
        if (error) throw new Error(`Falha ao consultar ${table}: ${error.message || 'erro de acesso'}`);
        const page = Array.isArray(data) ? data : [];
        output.push(...page);
        if (page.length < PAGE_SIZE) return output;
      }
    }

    async function gymData() {
      const [members, plans, memberships, invoices, payments, attendance, workouts, exercises, assessments, settings] = await Promise.all([
        rows('gym_members', 'id,full_name,phone,email,birth_date,status,notes,photo_url,created_at,updated_at'),
        rows('gym_plans', 'id,name,description,price_cents,billing_interval,duration_days,active,created_at,updated_at'),
        rows('gym_memberships', 'id,member_id,plan_id,plan_name_snapshot,price_cents,start_date,end_date,due_day,status,created_at,updated_at'),
        rows('gym_invoices', 'id,membership_id,member_id,amount_cents,due_date,reference_month,status,paid_at,payment_method,external_reference,notes,created_at,updated_at'),
        rows('gym_payments', 'id,invoice_id,member_id,amount_cents,method,status,transaction_reference,paid_at,received_by,notes,created_at'),
        rows('gym_attendance', 'id,member_id,occurred_at,source,access_granted,denial_reason,device_id,external_event_id,recorded_by,created_at'),
        rows('gym_workouts', 'id,member_id,title,notes,active,created_by,created_at,updated_at'),
        rows('gym_workout_exercises', 'id,workout_id,position,name,sets,reps,rest_seconds,duration_seconds,media_url,notes,created_at'),
        rows('gym_assessments', 'id,member_id,measured_at,weight_kg,height_cm,body_fat_percent,measurements,notes,created_by,created_at'),
        rows('gym_settings', 'id,academy_name,timezone,phone,updated_at')
      ]);
      return mapGym({ members, plans, memberships, invoices, payments, attendance, workouts, exercises, assessments, settings });
    }

    async function funcionalData() {
      const [members, subscriptions, payments, classes, attendance, workouts, exercises, assessments, announcements, pricing, settings] = await Promise.all([
        rows('students', 'id,auth_user_id,full_name,phone,email,enrollment_type,status,avatar_url,birth_date,created_at'),
        rows('subscriptions', 'id,student_id,monthly_amount_cents,currency,status,started_on,next_due_on,created_at,updated_at'),
        rows('payments', 'id,subscription_id,amount_cents,currency,method,status,reference_month,paid_at,confirmed_by,created_at'),
        rows('classes', 'id,class_date,starts_at,ends_at,location,status,notes,created_at'),
        rows('attendance', 'id,class_id,student_id,checked_in_at,method,recorded_by,notes,created_at'),
        rows('funcional_workouts', 'id,student_id,title,notes,active,created_by,created_at,updated_at'),
        rows('funcional_workout_exercises', 'id,workout_id,sort_order,name,sets,reps,rest_seconds,duration_seconds,media_url,notes,created_at'),
        rows('funcional_assessments', 'id,student_id,assessment_date,measurements,feelings,source,fitdays_image_url,notes,created_by,created_at,updated_at'),
        rows('funcional_announcements', 'id,title,message,audience,publish_at,expires_at,published,created_at'),
        rows('pricing_rules', 'id,enrollment_type,monthly_amount_cents,currency,active,updated_at'),
        rows('funcional_site_settings', 'id,settings,updated_at')
      ]);
      return mapFuncional({ members, subscriptions, payments, classes, attendance, workouts, exercises, assessments, announcements, pricing, settings });
    }

    return Object.freeze({
      async isAdmin() {
        const { data, error } = await client.rpc('is_funcional_spartan_admin');
        if (error) throw new Error(`Não foi possível validar o acesso administrativo: ${error.message || 'erro de permissão'}`);
        return data === true;
      },
      async loadUnit(unitId) {
        if (unitId === 'spartan-gym') return gymData();
        if (unitId === 'funcional-spartan') return funcionalData();
        throw new Error('Unidade desconhecida.');
      }
    });
  }

  function emptyData() {
    return { members: [], leads: [], opportunities: [], tasks: [], transactions: [], classes: [], workouts: [], exercises: [], services: [], inventory: [], inventoryMoves: [], accessEvents: [], assessments: [], activity: [], coupons: [], paymentHistory: [], plans: [], announcements: [], settings: {} };
  }

  function mapGym(source) {
    const out = emptyData();
    const membershipsByMember = new Map();
    for (const membership of source.memberships) {
      const list = membershipsByMember.get(membership.member_id) || [];
      list.push(membership);
      membershipsByMember.set(membership.member_id, list);
    }
    const plans = new Map(source.plans.map(plan => [plan.id, plan]));
    out.members = source.members.map(member => {
      const membership = (membershipsByMember.get(member.id) || []).sort((a,b) => Number(b.status === 'active') - Number(a.status === 'active') || String(b.start_date).localeCompare(String(a.start_date)))[0];
      return { id: member.id, fullName: member.full_name, mobile: member.phone || '', email: member.email || '', birthDate: member.birth_date || '', status: localStatus(member.status), notes: member.notes || '', photoUrl: member.photo_url || '', createdAt: datePart(member.created_at), plan: membership?.plan_name_snapshot || plans.get(membership?.plan_id)?.name || '', contractValidUntil: membership?.end_date || '', unitId: 'spartan-gym' };
    });
    const memberIds = new Set(out.members.map(member => member.id));
    out.plans = source.plans.map(plan => ({ id: plan.id, name: plan.name, description: plan.description || '', price: brl(plan.price_cents), interval: plan.billing_interval, durationDays: plan.duration_days, active: plan.active }));
    out.transactions = source.invoices.filter(invoice => memberIds.has(invoice.member_id)).map(invoice => ({ id: invoice.id, kind: 'Cobrança', memberId: invoice.member_id, description: invoice.notes || `Fatura ${invoice.reference_month || ''}`.trim(), amount: brl(invoice.amount_cents), date: datePart(invoice.created_at), dueDate: invoice.due_date, status: localStatus(invoice.status), paymentMethod: invoice.payment_method || '', unitId: 'spartan-gym' }));
    out.paymentHistory = source.payments;
    out.accessEvents = source.attendance.map(event => ({ id: event.id, memberId: event.member_id || '', result: event.access_granted ? 'Autorizado' : 'Negado', reason: event.denial_reason || event.source || 'Presença registrada', origin: event.source || 'Catraca', date: event.occurred_at || event.created_at, unitId: 'spartan-gym' }));
    const exercisesByWorkout = groupBy(source.exercises, exercise => exercise.workout_id);
    out.workouts = source.workouts.flatMap(workout => {
      const items = exercisesByWorkout.get(workout.id) || [];
      const rows = items.length ? items : [null];
      return rows.map((exercise, index) => ({ id: exercise?.id || `${workout.id}-${index}`, workoutId: workout.id, memberId: workout.member_id || '', name: workout.title, status: workout.active ? 'Ativo' : 'Finalizado', notes: [workout.notes, exercise?.notes].filter(Boolean).join('\n'), exercise: exercise?.name || '', sets: exercise?.sets || '', reps: exercise?.reps || '', rest: exercise?.rest_seconds || '', duration: exercise?.duration_seconds || '', video: exercise?.media_url || '', unitId: 'spartan-gym' }));
    });
    out.exercises = source.exercises.map(exercise => ({ id: exercise.id, name: exercise.name, category: 'Treino Spartan', group: '', media: exercise.media_url || '', instructions: exercise.notes || '' }));
    out.assessments = source.assessments.map(item => ({ id: item.id, memberId: item.member_id, date: item.measured_at, weight: item.weight_kg, height: item.height_cm, bodyFat: item.body_fat_percent, measurements: item.measurements, notes: item.notes || '' }));
    out.settings = source.settings[0] || {};
    return out;
  }

  function mapFuncional(source) {
    const out = emptyData();
    const subscriptionsByStudent = new Map();
    for (const subscription of source.subscriptions) {
      const list = subscriptionsByStudent.get(subscription.student_id) || [];
      list.push(subscription);
      subscriptionsByStudent.set(subscription.student_id, list);
    }
    const subscriptions = new Map(source.subscriptions.map(item => [item.id, item]));
    out.members = source.members.map(member => {
      const subscription = (subscriptionsByStudent.get(member.id) || []).sort((a,b) => Number(b.status === 'active') - Number(a.status === 'active') || String(b.started_on).localeCompare(String(a.started_on)))[0];
      return { id: member.id, fullName: member.full_name, mobile: member.phone || '', email: member.email || '', birthDate: member.birth_date || '', status: localStatus(member.status), createdAt: datePart(member.created_at), plan: subscription ? 'Assinatura Funcional' : '', contractValidUntil: subscription?.next_due_on || '', enrollmentType: member.enrollment_type, unitId: 'funcional-spartan' };
    });
    const memberIds = new Set(out.members.map(member => member.id));
    out.transactions = source.payments.filter(payment => memberIds.has(subscriptions.get(payment.subscription_id)?.student_id)).map(payment => ({ id: payment.id, kind: 'Cobrança', memberId: subscriptions.get(payment.subscription_id)?.student_id || '', description: 'Pagamento Funcional', amount: brl(payment.amount_cents), date: datePart(payment.paid_at || payment.created_at), dueDate: subscriptions.get(payment.subscription_id)?.next_due_on || '', status: localStatus(payment.status), paymentMethod: payment.method, unitId: 'funcional-spartan' }));
    out.paymentHistory = source.payments;
    out.classes = source.classes.map(item => ({ id: item.id, name: 'Aula Funcional', modality: 'Funcional Spartan', instructor: '', location: item.location, date: item.class_date, time: String(item.starts_at || '').slice(0,5), status: localStatus(item.status), notes: item.notes || '', unitId: 'funcional-spartan' }));
    out.accessEvents = source.attendance.map(event => ({ id: event.id, memberId: event.student_id, result: 'Autorizado', reason: 'Presença registrada', origin: event.method, date: event.checked_in_at, unitId: 'funcional-spartan' }));
    const exercisesByWorkout = groupBy(source.exercises, exercise => exercise.workout_id);
    out.workouts = source.workouts.flatMap(workout => {
      const items = exercisesByWorkout.get(workout.id) || [];
      const rows = items.length ? items : [null];
      return rows.map((exercise, index) => ({ id: exercise?.id || `${workout.id}-${index}`, workoutId: workout.id, memberId: workout.student_id || '', name: workout.title, status: workout.active ? 'Ativo' : 'Finalizado', notes: [workout.notes, exercise?.notes].filter(Boolean).join('\n'), exercise: exercise?.name || '', sets: exercise?.sets || '', reps: exercise?.reps || '', rest: exercise?.rest_seconds || '', duration: exercise?.duration_seconds || '', video: exercise?.media_url || '', unitId: 'funcional-spartan' }));
    });
    out.exercises = source.exercises.map(exercise => ({ id: exercise.id, name: exercise.name, category: 'Treino Funcional', group: '', media: exercise.media_url || '', instructions: exercise.notes || '' }));
    out.assessments = source.assessments.map(item => ({ id: item.id, memberId: item.student_id, date: item.assessment_date, measurements: item.measurements, notes: item.notes || '', unitId: 'funcional-spartan' }));
    out.announcements = source.announcements;
    out.plans = source.pricing.filter(item => item.active).map(item => ({ id: item.id, name: item.enrollment_type, price: brl(item.monthly_amount_cents), interval: 'monthly', unitId: 'funcional-spartan' }));
    out.settings = source.settings[0]?.settings || {};
    return out;
  }

  function groupBy(items, keyOf) {
    const groups = new Map();
    for (const item of items) {
      const key = keyOf(item);
      const list = groups.get(key) || [];
      list.push(item);
      groups.set(key, list);
    }
    return groups;
  }

  const api = Object.freeze({ createSupabaseReadRepository, mapGym, mapFuncional });
  root.SpartanSupabaseRepository = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
