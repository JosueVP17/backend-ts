import { db } from "../config/firebase"
import EmployeeModel from "../models/employee.model"

const collection = db.collection('EmpleadosTS')

export default class EmployeeRepository {
    async create(Empleado: EmployeeModel): Promise<string> {
        const employeeCreated = await collection.add({...Empleado})
        return employeeCreated.id
    }

    async update(id: string, employee: Partial<EmployeeModel>): Promise<void> {
        await collection.doc(id).update(employee)
    }

    async delete(id: string): Promise<void> {
        await collection.doc(id).delete()
    }

    async getAll(): Promise<EmployeeModel[]> {
        const employeesDocs = await collection.get()

        return employeesDocs.docs.map(emp => ({
            id: emp.id, ...emp.data()
        } as EmployeeModel))
    }

    async getByUser(user: string): Promise<EmployeeModel | null> {
        const employee = await collection.where("usuario", "==", user).get()

        if(employee.empty) {
            return null
        }

        const employeeFound = employee.docs[0]

        return {
            id: employeeFound.id,
            ...employeeFound.data()
        } as EmployeeModel
    }
}