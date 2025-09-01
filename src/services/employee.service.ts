import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import EmployeeModel from '../models/employee.model'
import EmployeeRepository from '../repositories/employee.repository'
import dotenv from 'dotenv'
dotenv.config()

export default class EmployeeService {
    private employeeRepository = new EmployeeRepository()

    async create(employee: EmployeeModel): Promise<string> {
        const all = await this.employeeRepository.getAll()

        const existFullName = all.find(
            emp => emp.nombre == employee.nombre &&
                   emp.apaterno == employee.apaterno &&
                   emp.amaterno == employee.amaterno
        )

        if(existFullName) {
            throw new Error('Employee already exists')
        }

        const existUser = await this.employeeRepository.getByUser(employee.usuario)

        if(existUser) {
            throw new Error('User already exists')
        }

        employee.password = await bcrypt.hash(employee.password, 10)

        return await this.employeeRepository.create(employee)
    }

    async update(id: string, employee: Partial<EmployeeModel>): Promise<void> {
        if(employee.password) {
            employee.password = await bcrypt.hash(employee.password, 10)
        }
        await this.employeeRepository.update(id, employee)
    }

    async delete(id: string): Promise<void> {
        return this.employeeRepository.delete(id)
    }

    async getAll(): Promise<EmployeeModel[]> {
        return await this.employeeRepository.getAll()
    }

    async login(user: string, password: string): Promise<string> {
        const employee = await this.employeeRepository.getByUser(user)

        if(!employee) {
            throw new Error('User not found')
        }

        const valid = await bcrypt.compare(password, employee.password)

        if(!valid) {
            throw new Error('Incorrect password')
        }

        return jwt.sign({
            usuario: employee.usuario,
            id: employee.id,
            nombre: employee.nombre
        }, process.env.JWT_SECRET!, {
            expiresIn: '1h'
        })
    }
}