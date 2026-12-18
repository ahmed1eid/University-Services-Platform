import { useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icons.jsx'

// Custom role names can be Arabic or English, with digits, spaces, _ or -.
const ROLE_NAME_PATTERN = /^[\p{L}][\p{L}\p{N} _-]*$/u
const PERMISSION_CODE_PATTERN = /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/

const RESOURCE_LABELS = {
  departments: 'الأقسام',
  doctors: 'أعضاء هيئة التدريس',
  courses: 'المقررات الدراسية',
  'teaching-assistants': 'المساعدون التدريسيون',
  students: 'الطلاب',
  enrollments: 'التسجيلات',
  users: 'المستخدمون',
  roles: 'الأدوار',
  permissions: 'الصلاحيات',
}

const ACTION_LABELS = {
  read: 'عرض',
  create: 'إضافة',
  update: 'تعديل',
  delete: 'حذف',
}

const groupPermissions = (permissions) => {
  const groups = new Map()
  for (const permission of permissions) {
    const [resource, action = ''] = String(permission.code || '').split(':')
    if (!groups.has(resource)) groups.set(resource, { resource, items: [] })
    groups.get(resource).items.push({ permission, action })
  }
  return [...groups.values()]
}

const selectIds = (setter, ids, checked) => {
  setter((previous) => {
    const next = new Set(previous)
    for (const id of ids) {
      if (checked) next.add(id)
      else next.delete(id)
    }
    return next
  })
}

const translateError = (error) => {
  if (!error) return 'حصل خطأ، جرب تاني.'
  if (error.status === 409) return 'القيمة دي مستخدمة بالفعل (زي الإيميل أو الكود أو اسم الدور).'
  if (error.status === 403) return 'مش عندك صلاحية للعملية دي.'
  if (error.status === 401) return 'الجلسة انتهت، سجّل الدخول تاني.'
  return error.message || 'حصل خطأ، جرب تاني.'
}

const toggleId = (setter, id) => {
  setter((previous) => {
    const next = new Set(previous)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
}

function UserDialog({ row, roles, canManageRoles, onClose, onSaved, onNewRole }) {
  const editing = Boolean(row?.id)
  const [fullName, setFullName] = useState(row?.full_name || '')
  const [email, setEmail] = useState(row?.email || '')
  const [password, setPassword] = useState('')
  const [isActive, setIsActive] = useState(row ? Boolean(row.is_active) : true)
  const [roleIds, setRoleIds] = useState(
    () => new Set((row?.roles || []).map((role) => role.id))
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    if (!fullName.trim() || !email.trim()) {
      setError('الاسم والبريد الإلكتروني مطلوبين.')
      return
    }

    if ((!editing || password) && password.length < 8) {
      setError('كلمة المرور لازم تكون 8 أحرف على الأقل.')
      return
    }

    const payload = {
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      is_active: isActive,
    }
    if (password) payload.password = password
    if (canManageRoles) payload.role_ids = [...roleIds]

    setSubmitting(true)
    try {
      if (editing) await api.update('users', row.id, payload)
      else await api.create('users', payload)
      await onSaved(editing ? 'تم تحديث المستخدم.' : 'تم إنشاء المستخدم.')
    } catch (err) {
      setError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
    >
      <form className="modal-card wide" dir="rtl" onSubmit={submit}>
        <div className="modal-head">
          <div className="modal-title">
            <span className="modal-icon" aria-hidden="true">
              <Icon name="user" size={19} />
            </span>
            <h3>{editing ? `تعديل المستخدم: ${row.full_name}` : 'إضافة مستخدم جديد'}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <label className="field">
          الاسم بالكامل
          <input
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            maxLength={120}
            disabled={submitting}
            required
          />
        </label>

        <label className="field">
          البريد الإلكتروني
          <input
            type="email"
            dir="ltr"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={120}
            disabled={submitting}
            required
          />
        </label>

        <label className="field">
          {editing ? 'كلمة مرور جديدة (اتركها فاضية من غير تغيير)' : 'كلمة المرور'}
          <input
            type="password"
            dir="ltr"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={editing ? undefined : 8}
            placeholder={editing ? '••••••••' : '8 أحرف على الأقل'}
            disabled={submitting}
            required={!editing}
          />
        </label>

        <label className="check-field">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            disabled={submitting}
          />
          الحساب نشط (يقدر يسجّل الدخول)
        </label>

        <div className="field">
          <div className="field-head">
            <span>الأدوار الممنوحة للحساب</span>
            {canManageRoles && roles.length > 0 && (
              <span className="field-hint">
                تم اختيار {roleIds.size} من {roles.length} دور
              </span>
            )}
          </div>

          {canManageRoles ? (
            roles.length === 0 ? (
              <div className="hint-box empty-roles">
                <span>مفيش أدوار متاحة لسه. اعمل دور جديد واختار صلاحياته، وبعدين ارجع اختاره هنا.</span>
                {onNewRole && (
                  <button type="button" className="btn btn-sm btn-primary" onClick={onNewRole}>
                    <Icon name="plus" size={14} />
                    إنشاء دور جديد
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="role-pick-grid" role="group" aria-label="اختيار أدوار المستخدم">
                  {roles.map((role) => {
                    const selected = roleIds.has(role.id)
                    return (
                      <label
                        key={role.id}
                        className={`role-pick${selected ? ' selected' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleId(setRoleIds, role.id)}
                          disabled={submitting}
                        />
                        <span className="role-pick-body">
                          <span className="role-pick-title">
                            <strong dir="auto">{role.name}</strong>
                            {role.is_system && <span className="chip on">نظام</span>}
                            <span className="role-perm-count">
                              {(role.permissions || []).length} صلاحية
                            </span>
                          </span>
                          {role.description && <small dir="auto">{role.description}</small>}
                        </span>
                      </label>
                    )
                  })}
                </div>
                {roleIds.size === 0 && (
                  <span className="hint-box warn">
                    الحساب من غير دور هيتعمل عادي، بس مش هيقدر يشوف أي صفحة لحد ما تضيفله دور.
                  </span>
                )}
              </>
            )
          ) : (
            <p className="hint-box">
              مش عندك صلاحية عرض الأدوار، فمش هتقدر تعدّل أدوار المستخدم.
            </p>
          )}
        </div>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جاري الحفظ...
              </>
            ) : editing ? (
              'حفظ التعديلات'
            ) : (
              'إنشاء المستخدم'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

function RoleDialog({ row, permissions, onClose, onSaved }) {
  const editing = Boolean(row?.id)
  const isSystem = Boolean(row?.is_system)
  const [name, setName] = useState(row?.name || '')
  const [description, setDescription] = useState(row?.description || '')
  const [permissionIds, setPermissionIds] = useState(
    () => new Set((row?.permissions || []).map((permission) => permission.id))
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    const normalizedName = name.trim().toLowerCase()
    const normalizedDescription = description.trim()

    if (!isSystem) {
      if (!ROLE_NAME_PATTERN.test(normalizedName)) {
        setError('اسم الدور لازم يبدأ بحرف (عربي أو إنجليزي) ويقدر يحتوي على حروف وأرقام ومسافات و _ أو -.')
        return
      }
    }

    if (isSystem && !normalizedDescription) {
      setError('وصف الدور النظامي مطلوب.')
      return
    }

    const payload = {}
    if (!isSystem) {
      payload.name = normalizedName
      payload.permission_ids = [...permissionIds]
    }
    if (normalizedDescription) payload.description = normalizedDescription

    setSubmitting(true)
    try {
      if (editing) await api.update('roles', row.id, payload)
      else await api.create('roles', payload)
      await onSaved(editing ? 'تم تحديث الدور.' : 'تم إنشاء الدور.')
    } catch (err) {
      setError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
    >
      <form className="modal-card wide" dir="rtl" onSubmit={submit}>
        <div className="modal-head">
          <div className="modal-title">
            <span className="modal-icon" aria-hidden="true">
              <Icon name="shield" size={19} />
            </span>
            <h3>{editing ? `تعديل الدور: ${row.name}` : 'إضافة دور جديد'}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <label className="field">
          اسم الدور
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="مثال: مشرف شؤون الطلاب"
            dir="auto"
            maxLength={50}
            disabled={submitting || isSystem}
            required
          />
          <span className="hint-box">
            سمّي الدور زي ما تحب — عربي أو إنجليزي (مثال: مشرف شؤون الطلاب أو registrar).
          </span>
        </label>

        <label className="field">
          الوصف
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={255}
            disabled={submitting}
          />
        </label>

        <div className="field">
          <div className="field-head">
            <span>الصلاحيات</span>
            {!isSystem && permissions.length > 0 && (
              <div className="perm-toolbar">
                <span className="field-hint">
                  تم اختيار {permissionIds.size} من {permissions.length}
                </span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() =>
                    selectIds(
                      setPermissionIds,
                      permissions.map((permission) => permission.id),
                      true
                    )
                  }
                  disabled={submitting || permissionIds.size === permissions.length}
                >
                  تحديد الكل
                </button>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setPermissionIds(new Set())}
                  disabled={submitting || permissionIds.size === 0}
                >
                  مسح الكل
                </button>
              </div>
            )}
          </div>

          {isSystem ? (
            <p className="hint-box">
              دور النظام (admin) بياخد كل الصلاحيات تلقائياً، بما فيها أي صلاحية جديدة.
            </p>
          ) : permissions.length === 0 ? (
            <p className="hint-box">مفيش صلاحيات متاحة حالياً.</p>
          ) : (
            <div className="perm-groups">
              {groupPermissions(permissions).map((group) => {
                const ids = group.items.map(({ permission }) => permission.id)
                const selectedCount = ids.filter((id) => permissionIds.has(id)).length
                const allSelected = selectedCount === ids.length
                return (
                  <div className="perm-group" key={group.resource}>
                    <div className="perm-group-head">
                      <div className="perm-group-title">
                        <strong>{RESOURCE_LABELS[group.resource] || group.resource}</strong>
                        <span className="perm-group-count">
                          {selectedCount}/{ids.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="perm-group-toggle"
                        onClick={() => selectIds(setPermissionIds, ids, !allSelected)}
                        disabled={submitting}
                      >
                        {allSelected ? 'إلغاء الكل' : 'تحديد الكل'}
                      </button>
                    </div>
                    <div className="check-grid">
                      {group.items.map(({ permission, action }) => (
                        <label key={permission.id}>
                          <input
                            type="checkbox"
                            checked={permissionIds.has(permission.id)}
                            onChange={() => toggleId(setPermissionIds, permission.id)}
                            disabled={submitting}
                          />
                          <span className="perm-item-body">
                            <span className="perm-item-title">
                              <strong>{ACTION_LABELS[action] || permission.code}</strong>
                              <code dir="ltr">{permission.code}</code>
                            </span>
                            {permission.description && (
                              <small dir="auto">{permission.description}</small>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جاري الحفظ...
              </>
            ) : editing ? (
              'حفظ التعديلات'
            ) : (
              'إنشاء الدور'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

function PermissionDialog({ row, onClose, onSaved }) {
  const editing = Boolean(row?.id)
  const [code, setCode] = useState(row?.code || '')
  const [description, setDescription] = useState(row?.description || '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    const normalizedCode = code.trim().toLowerCase()
    const normalizedDescription = description.trim()

    if (!editing && !PERMISSION_CODE_PATTERN.test(normalizedCode)) {
      setError('كود الصلاحية لازم يكون بصيغة resource:action بحروف إنجليزية صغيرة وأرقام و - (مثال: reports:read).')
      return
    }

    if (editing && !normalizedDescription) {
      setError('الوصف مطلوب عند تعديل الصلاحية.')
      return
    }

    setSubmitting(true)
    try {
      if (editing) {
        await api.update('permissions', row.id, { description: normalizedDescription })
      } else {
        const payload = { code: normalizedCode }
        if (normalizedDescription) payload.description = normalizedDescription
        await api.create('permissions', payload)
      }
      await onSaved(editing ? 'تم تحديث الصلاحية.' : 'تم إنشاء الصلاحية وإضافتها لدور الأدمن.')
    } catch (err) {
      setError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
    >
      <form className="modal-card wide" dir="rtl" onSubmit={submit}>
        <div className="modal-head">
          <div className="modal-title">
            <span className="modal-icon" aria-hidden="true">
              <Icon name="key" size={19} />
            </span>
            <h3>{editing ? `تعديل الصلاحية: ${row.code}` : 'إضافة صلاحية جديدة'}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <label className="field">
          كود الصلاحية
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="reports:read"
            dir="ltr"
            maxLength={100}
            disabled={submitting || editing}
            required
          />
          <span className="hint-box">
            صيغة الكود: resource:action — أمثلة: reports:read، reports:create، payroll:update.
          </span>
        </label>

        <label className="field">
          الوصف
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={255}
            disabled={submitting}
          />
        </label>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جاري الحفظ...
              </>
            ) : editing ? (
              'حفظ التعديلات'
            ) : (
              'إنشاء الصلاحية'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function AdminPage({ notify }) {
  const { user: currentUser, can, refresh } = useAuth()
  const canReadUsers = can('users:read')
  const canReadRoles = can('roles:read')
  const canReadPermissions = can('permissions:read')

  const tabs = useMemo(
    () =>
      [
        canReadUsers && { key: 'users', label: 'المستخدمون', icon: 'user' },
        canReadRoles && { key: 'roles', label: 'الأدوار', icon: 'shield' },
        canReadPermissions && {
          key: 'permissions',
          label: 'الصلاحيات',
          icon: 'key',
        },
      ].filter(Boolean),
    [canReadUsers, canReadRoles, canReadPermissions]
  )

  const [tab, setTab] = useState(tabs[0]?.key || '')
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [dialog, setDialog] = useState(null)

  const activeTab = tabs.some((item) => item.key === tab) ? tab : tabs[0]?.key || ''

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [userRows, roleRows, permissionRows] = await Promise.all([
        canReadUsers ? api.list('users') : Promise.resolve(null),
        canReadRoles ? api.list('roles') : Promise.resolve(null),
        canReadPermissions ? api.list('permissions') : Promise.resolve(null),
      ])
      setUsers(Array.isArray(userRows) ? userRows : [])
      setRoles(Array.isArray(roleRows) ? roleRows : [])
      setPermissions(Array.isArray(permissionRows) ? permissionRows : [])
      setLoadError('')
    } catch (error) {
      setLoadError(error.message || 'تعذر تحميل البيانات.')
    } finally {
      setLoading(false)
    }
  }, [canReadUsers, canReadRoles, canReadPermissions])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const afterChange = async (message) => {
    setDialog(null)
    notify?.(message)
    await refresh()
    await loadAll()
  }

  const removeRecord = async (resource, id, question, successMessage) => {
    if (!confirm(question)) return
    try {
      await api.remove(resource, id)
      notify?.(successMessage)
      await refresh()
      await loadAll()
    } catch (error) {
      notify?.(translateError(error), true)
    }
  }

  if (tabs.length === 0) {
    return (
      <div className="state-box">
        <span className="state-icon">
          <Icon name="lock" size={22} />
        </span>
        <strong>مفيش صلاحية وصول</strong>
        <span>مش عندك صلاحية الوصول لإدارة المستخدمين أو الأدوار أو الصلاحيات.</span>
      </div>
    )
  }

  const counts = {
    users: users.length,
    roles: roles.length,
    permissions: permissions.length,
  }

  const canCreateCurrent =
    (activeTab === 'users' && can('users:create')) ||
    (activeTab === 'roles' && can('roles:create')) ||
    (activeTab === 'permissions' && can('permissions:create'))

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>إدارة المستخدمين والصلاحيات</h2>
          <p className="page-sub">
            أنشئ المستخدمين، حدد الصلاحيات، واعمل أدوار تجمع الصلاحيات وتوزّعها على المستخدمين.
          </p>
        </div>

        {canCreateCurrent && (
          <div className="page-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setDialog({ type: activeTab })}
            >
              <Icon name="plus" size={17} />
              {activeTab === 'users'
                ? 'إضافة مستخدم'
                : activeTab === 'roles'
                  ? 'إضافة دور'
                  : 'إضافة صلاحية'}
            </button>
          </div>
        )}
      </div>

      <div className="admin-tabs" role="tablist" aria-label="أقسام الإدارة">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={activeTab === item.key}
            className={`tab${activeTab === item.key ? ' active' : ''}`}
            onClick={() => {
              setTab(item.key)
              setDialog(null)
            }}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
            <span className="tab-count">{counts[item.key]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="state-box" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>جاري تحميل البيانات...</span>
        </div>
      ) : loadError ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="alert" size={22} />
          </span>
          <strong>تعذر تحميل البيانات</strong>
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm" onClick={() => loadAll()}>
            <Icon name="refresh" size={15} />
            حاول تاني
          </button>
        </div>
      ) : activeTab === 'users' ? (
        users.length === 0 ? (
          <div className="state-box">
            <span className="state-icon">
              <Icon name="user" size={22} />
            </span>
            <strong>مفيش مستخدمين لعرضهم</strong>
            <span>ضيف أول مستخدم من زرار «إضافة مستخدم».</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>البريد الإلكتروني</th>
                  <th>الأدوار</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.id}>
                    <td data-label="الاسم">
                      <span className="inline-cell">
                        <span>{account.full_name}</span>
                        {account.id === currentUser?.id && (
                          <span className="chip on">أنت</span>
                        )}
                      </span>
                    </td>
                    <td data-label="البريد الإلكتروني">
                      <span dir="ltr">{account.email}</span>
                    </td>
                    <td data-label="الأدوار">
                      <div className="chips">
                        {(account.roles || []).length === 0 ? (
                          <span className="chip">بدون دور</span>
                        ) : (
                          (account.roles || []).map((role) => (
                            <span className="chip" key={role.id}>
                              {role.name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td data-label="الحالة">
                      <span className={`chip ${account.is_active ? 'ok' : 'off'}`}>
                        {account.is_active ? 'نشط' : 'موقوف'}
                      </span>
                    </td>
                    <td className="actions" data-label="إجراءات">
                      <div className="row-actions">
                        {can('users:update') && (
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setDialog({ type: 'users', row: account })}
                          >
                            <Icon name="edit" size={14} />
                            تعديل
                          </button>
                        )}
                        {can('users:delete') && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() =>
                              removeRecord(
                                'users',
                                account.id,
                                `حذف المستخدم ${account.full_name}؟`,
                                'تم حذف المستخدم.'
                              )
                            }
                          >
                            <Icon name="trash" size={14} />
                            حذف
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : activeTab === 'roles' ? (
        roles.length === 0 ? (
          <div className="state-box">
            <span className="state-icon">
              <Icon name="shield" size={22} />
            </span>
            <strong>مفيش أدوار لعرضها</strong>
            <span>اعمل أول دور من زرار «إضافة دور».</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الدور</th>
                  <th>الوصف</th>
                  <th>الصلاحيات</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td data-label="الدور">
                      <span className="inline-cell">
                        <strong>{role.name}</strong>
                        {role.is_system && <span className="chip on">نظام</span>}
                      </span>
                    </td>
                    <td data-label="الوصف">
                      <span dir="auto">{role.description || '—'}</span>
                    </td>
                    <td data-label="الصلاحيات">
                      <div className="chips">
                        {role.is_system ? (
                          <span className="chip on">
                            كل الصلاحيات ({(role.permissions || []).length})
                          </span>
                        ) : (role.permissions || []).length === 0 ? (
                          <span className="chip">بدون صلاحيات</span>
                        ) : (
                          (role.permissions || []).map((permission) => (
                            <span className="chip" key={permission.id}>
                              {permission.code}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="actions" data-label="إجراءات">
                      <div className="row-actions">
                        {can('roles:update') && (
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setDialog({ type: 'roles', row: role })}
                          >
                            <Icon name="edit" size={14} />
                            تعديل
                          </button>
                        )}
                        {can('roles:delete') && !role.is_system && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() =>
                              removeRecord(
                                'roles',
                                role.id,
                                `حذف الدور ${role.name}؟`,
                                'تم حذف الدور.'
                              )
                            }
                          >
                            <Icon name="trash" size={14} />
                            حذف
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : permissions.length === 0 ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="key" size={22} />
          </span>
          <strong>مفيش صلاحيات لعرضها</strong>
          <span>ضيف أول صلاحية من زرار «إضافة صلاحية».</span>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الكود</th>
                <th>الوصف</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((permission) => (
                <tr key={permission.id}>
                  <td data-label="الكود">
                    <code dir="ltr">{permission.code}</code>
                  </td>
                  <td data-label="الوصف">
                    <span dir="auto">{permission.description || '—'}</span>
                  </td>
                  <td className="actions" data-label="إجراءات">
                    <div className="row-actions">
                      {can('permissions:update') && (
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => setDialog({ type: 'permissions', row: permission })}
                        >
                          <Icon name="edit" size={14} />
                          تعديل
                        </button>
                      )}
                      {can('permissions:delete') && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            removeRecord(
                              'permissions',
                              permission.id,
                              `حذف الصلاحية ${permission.code}؟ لو مربوطة بأدوار هتتشال منها.`,
                              'تم حذف الصلاحية.'
                            )
                          }
                        >
                          <Icon name="trash" size={14} />
                          حذف
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.type === 'users' && (
        <UserDialog
          row={dialog.row}
          roles={roles}
          canManageRoles={canReadRoles}
          onClose={() => setDialog(null)}
          onSaved={afterChange}
          onNewRole={
            can('roles:create')
              ? () => {
                  setTab('roles')
                  setDialog({ type: 'roles' })
                }
              : undefined
          }
        />
      )}

      {dialog?.type === 'roles' && (
        <RoleDialog
          row={dialog.row}
          permissions={permissions}
          onClose={() => setDialog(null)}
          onSaved={afterChange}
        />
      )}

      {dialog?.type === 'permissions' && (
        <PermissionDialog
          row={dialog.row}
          onClose={() => setDialog(null)}
          onSaved={afterChange}
        />
      )}
    </div>
  )
}
