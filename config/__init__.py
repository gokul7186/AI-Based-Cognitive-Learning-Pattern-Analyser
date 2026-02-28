import pymysql

# Configure PyMySQL to work as a drop-in replacement for mysqlclient
pymysql.install_as_MySQLdb()
