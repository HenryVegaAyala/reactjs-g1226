import { useEffect } from 'react'
import { App, Button, Form, Input, Space } from 'antd'
import { tareaSchema, type TareaInput } from '../model/tarea'
import { useTareas } from '../context/TareasContext'
import { reglaZod } from '@/shared/utils/reglaZod'

export function FormularioTarea() {
  const [form] = Form.useForm<TareaInput>() // set de valores y reset de valores formulario de antd
  const { message } = App.useApp() // alertas de antd
  const { tareaEnEdicion, guardarTarea, cancelarEdicion } = useTareas() // Context
  const editando = tareaEnEdicion !== null  // flag para saber si estamos editando o creando

  useEffect(() => {
    if (tareaEnEdicion) { // Si es editar, setear los valores del formulario con los de la tarea en edición
      form.setFieldsValue({
        titulo: tareaEnEdicion.titulo,
        descripcion: tareaEnEdicion.descripcion,
      })
    } else {
      form.resetFields() // Si es crear, resetear los valores del formulario
    }
  }, [tareaEnEdicion, form])

  const onFinish = (values: TareaInput) => {
    guardarTarea(values)
    message.success(editando ? 'Tarea actualizada' : 'Tarea creada')
    form.resetFields()
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      aria-label={editando ? 'Editar tarea' : 'Nueva tarea'}
      requiredMark={false}
    >
      <Form.Item
        label="Título"
        name="titulo"
        rules={[reglaZod(tareaSchema.shape.titulo)]}
      >
        <Input placeholder="¿Qué hay que hacer?" maxLength={100} />
      </Form.Item>

      <Form.Item
        label="Descripción"
        name="descripcion"
        rules={[reglaZod(tareaSchema.shape.descripcion)]}
      >
        <Input.TextArea placeholder="Detalles (opcional)" rows={3} maxLength={500} showCount />
      </Form.Item>

      <Space>
        <Button type="primary" htmlType="submit">
          {editando ? 'Guardar cambios' : 'Agregar tarea'}
        </Button>
        {editando && <Button onClick={cancelarEdicion}>Cancelar</Button>}
      </Space>
    </Form>
  )
}
