'use client';

import React, { useState } from 'react';
import { ParsedClass } from '@/lib/ocr';
import { Pencil, Check, X, Plus, Trash2 } from 'lucide-react';

interface ScheduleReviewProps {
  schoolName?: string;
  term?: string;
  classes: ParsedClass[];
  onConfirm: (data: {
    schoolName?: string;
    term?: string;
    classes: ParsedClass[];
  }) => void;
  onCancel: () => void;
}

export function ScheduleReview({
  schoolName: initialSchoolName,
  term: initialTerm,
  classes: initialClasses,
  onConfirm,
  onCancel,
}: ScheduleReviewProps) {
  const [schoolName, setSchoolName] = useState(initialSchoolName || '');
  const [term, setTerm] = useState(initialTerm || '');
  const [classes, setClasses] = useState<ParsedClass[]>(initialClasses);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingClass, setEditingClass] = useState<ParsedClass | null>(null);

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditingClass({ ...classes[index] });
  };

  const handleSave = () => {
    if (editingIndex !== null && editingClass) {
      const newClasses = [...classes];
      newClasses[editingIndex] = editingClass;
      setClasses(newClasses);
      setEditingIndex(null);
      setEditingClass(null);
    }
  };

  const handleCancel = () => {
    setEditingIndex(null);
    setEditingClass(null);
  };

  const handleDelete = (index: number) => {
    setClasses(classes.filter((_, i) => i !== index));
  };

  const handleAdd = () => {
    const newPeriod = Math.max(...classes.map(c => c.period), 0) + 1;
    const newClass: ParsedClass = {
      period: newPeriod,
      className: 'New Class',
      teacherName: '',
      roomNumber: '',
    };
    setClasses([...classes, newClass]);
    setEditingIndex(classes.length);
    setEditingClass(newClass);
  };

  const handleConfirm = () => {
    onConfirm({
      schoolName: schoolName || undefined,
      term: term || undefined,
      classes,
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label htmlFor="schoolName" className="block text-sm font-medium text-gray-700">
            School Name
          </label>
          <input
            type="text"
            id="schoolName"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Enter school name"
          />
        </div>

        <div>
          <label htmlFor="term" className="block text-sm font-medium text-gray-700">
            Term
          </label>
          <input
            type="text"
            id="term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., Fall 2024"
          />
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Classes</h3>
          <button
            onClick={handleAdd}
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Class
          </button>
        </div>

        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Class Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Teacher
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Room
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {classes.map((cls, index) => (
                <tr key={index}>
                  {editingIndex === index ? (
                    <>
                      <td className="whitespace-nowrap px-6 py-4">
                        <input
                          type="number"
                          value={editingClass?.period || ''}
                          onChange={(e) =>
                            setEditingClass({
                              ...editingClass!,
                              period: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-16 rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <input
                          type="text"
                          value={editingClass?.className || ''}
                          onChange={(e) =>
                            setEditingClass({
                              ...editingClass!,
                              className: e.target.value,
                            })
                          }
                          className="w-full rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <input
                          type="text"
                          value={editingClass?.teacherName || ''}
                          onChange={(e) =>
                            setEditingClass({
                              ...editingClass!,
                              teacherName: e.target.value,
                            })
                          }
                          className="w-full rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <input
                          type="text"
                          value={editingClass?.roomNumber || ''}
                          onChange={(e) =>
                            setEditingClass({
                              ...editingClass!,
                              roomNumber: e.target.value,
                            })
                          }
                          className="w-20 rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <button
                          onClick={handleSave}
                          className="mr-2 text-green-600 hover:text-green-900"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={handleCancel}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        {cls.period}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        {cls.className}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {cls.teacherName || '-'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {cls.roomNumber || '-'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(index)}
                          className="mr-2 text-blue-600 hover:text-blue-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(index)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <button
          onClick={onCancel}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={classes.length === 0}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-500 disabled:bg-gray-300"
        >
          Confirm Schedule
        </button>
      </div>
    </div>
  );
}